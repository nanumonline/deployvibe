import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

/**
 * GitHub Actions 워크플로우 실행 로그를 가져옵니다.
 */
export async function getWorkflowRunLogs(
  owner: string,
  repo: string,
  runId: number
): Promise<{ logs: string | null; error?: string }> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session || !session.provider_token) {
      return {
        logs: null,
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 2. GitHub API 초기화
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    // 3. 워크플로우 실행 로그 다운로드
    try {
      const { data: logData } = await octokit.actions.downloadWorkflowRunLogs({
        owner,
        repo,
        run_id: runId,
      });

      // 로그는 ArrayBuffer이므로 텍스트로 변환
      let logs: string;
      if (logData instanceof ArrayBuffer) {
        logs = new TextDecoder().decode(logData);
      } else if (typeof logData === "string") {
        logs = logData;
      } else {
        logs = String(logData);
      }

      return { logs };
    } catch (logError: any) {
      // CORS 에러는 예상된 동작 (브라우저에서 직접 GitHub 로그 다운로드 불가)
      // 에러를 조용히 처리하고 GitHub Actions 링크만 제공
      if (logError.message?.includes("CORS") || logError.message?.includes("Access-Control")) {
        console.info("Workflow logs cannot be fetched directly from browser due to CORS policy. Use GitHub Actions link to view logs.");
      } else {
        console.warn("Failed to fetch workflow logs:", logError);
      }
      return {
        logs: null,
        error: null, // CORS 에러는 사용자에게 표시하지 않음
      };
    }
  } catch (error: any) {
    console.error("Error fetching workflow logs:", error);
    return {
      logs: null,
      error: error.message || "Failed to fetch workflow logs",
    };
  }
}

/**
 * 로그에서 에러 메시지를 추출합니다.
 */
export function extractErrorFromLogs(logs: string): string | null {
  if (!logs) return null;

  // 일반적인 에러 패턴 찾기
  const errorPatterns = [
    /Error:\s*(.+)/gi,
    /error:\s*(.+)/gi,
    /❌\s*(.+)/gi,
    /Failed:\s*(.+)/gi,
    /FAILED\s*(.+)/gi,
    /Missing\s+environment\s+variable\s+(.+)/gi,
    /Build\s+failed\s+with\s+exit\s+code\s+\d+/gi,
  ];

  for (const pattern of errorPatterns) {
    const matches = logs.match(pattern);
    if (matches && matches.length > 0) {
      // 가장 최근 에러 메시지 반환
      const lastMatch = matches[matches.length - 1];
      return lastMatch.trim();
    }
  }

  // 에러가 있지만 패턴이 매치되지 않는 경우, 에러가 포함된 라인 찾기
  const lines = logs.split("\n");
  const errorLines = lines.filter(
    (line) =>
      line.toLowerCase().includes("error") ||
      line.includes("❌") ||
      line.toLowerCase().includes("failed")
  );

  if (errorLines.length > 0) {
    // 가장 최근 에러 라인 반환 (최대 200자)
    const errorLine = errorLines[errorLines.length - 1].trim();
    return errorLine.length > 200 ? errorLine.substring(0, 200) + "..." : errorLine;
  }

  return null;
}

/**
 * 로그를 파싱하여 구조화된 로그 엔트리로 변환합니다.
 */
export interface LogEntry {
  timestamp: string;
  level: "info" | "success" | "error" | "warning";
  message: string;
}

export function parseLogsToEntries(logs: string): LogEntry[] {
  if (!logs) return [];

  const lines = logs.split("\n").filter((line) => line.trim());
  const entries: LogEntry[] = [];

  for (const line of lines) {
    // 타임스탬프 추출 (형식 다양)
    let timestamp = new Date().toLocaleTimeString("ko-KR");
    let message = line.trim();

    // GitHub Actions 로그 형식: 2024-01-01T12:00:00.000Z [info] message
    const timestampMatch = line.match(/^(\d{4}-\d{2}-\d{2}T[\d:.]+\w)/);
    if (timestampMatch) {
      try {
        timestamp = new Date(timestampMatch[1]).toLocaleTimeString("ko-KR");
        message = line.substring(timestampMatch[0].length).trim();
      } catch {
        // 타임스탬프 파싱 실패 시 무시
      }
    }

    // 로그 레벨 판단
    let level: LogEntry["level"] = "info";
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes("error") || message.includes("❌") || lowerMessage.includes("failed")) {
      level = "error";
    } else if (lowerMessage.includes("warning") || message.includes("⚠")) {
      level = "warning";
    } else if (lowerMessage.includes("success") || message.includes("✓") || message.includes("✔")) {
      level = "success";
    }

    entries.push({
      timestamp,
      level,
      message,
    });
  }

  return entries;
}

