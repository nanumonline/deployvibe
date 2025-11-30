import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { getRepositoryPublicKey, encryptSecret } from "@/lib/github-secret";

/**
 * 환경 변수 에러를 감지하고 필요한 환경 변수를 추출합니다.
 */
export function detectMissingEnvironmentVariable(errorMessage: string): string | null {
  if (!errorMessage) return null;

  // "Missing environment variable XXXX" 패턴 찾기
  // 예: "Error: Missing environment variable NEXT_PUBLIC_SUPABASE_URL"
  const patterns = [
    /Error:\s*Missing\s+environment\s+variable\s+([A-Z_][A-Z0-9_]*)/gi,
    /Missing\s+environment\s+variable\s+([A-Z_][A-Z0-9_]*)/gi,
    /environment\s+variable\s+([A-Z_][A-Z0-9_]*)\s+is\s+not\s+set/gi,
    /environment\s+variable\s+([A-Z_][A-Z0-9_]*)\s+missing/gi,
  ];

  for (const pattern of patterns) {
    const match = errorMessage.match(pattern);
    if (match) {
      // 첫 번째 캡처 그룹이 있으면 반환
      if (match[1]) {
        return match[1];
      }
      // 전체 매치에서 마지막 환경 변수 이름 추출
      const varNameMatch = match[0].match(/([A-Z_][A-Z0-9_]+)$/);
      if (varNameMatch && varNameMatch[1]) {
        return varNameMatch[1];
      }
    }
  }

  return null;
}

/**
 * Quick Fix 결과
 */
export interface QuickFixResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * GitHub Repository Secret을 추가합니다.
 */
export async function addGitHubSecret(
  owner: string,
  repo: string,
  secretName: string,
  secretValue: string
): Promise<QuickFixResult> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session || !session.provider_token) {
      return {
        success: false,
        message: "Failed to add secret",
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 2. GitHub API 초기화
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    // 3. Public Key 가져오기
    const { data: publicKeyData } = await octokit.actions.getRepoPublicKey({
      owner,
      repo,
    });

    // 4. Secret 암호화
    const encryptedValue = await encryptSecret(publicKeyData.key, secretValue);

    // 5. Secret 생성/업데이트
    await octokit.actions.createOrUpdateRepoSecret({
      owner,
      repo,
      secret_name: secretName,
      encrypted_value: encryptedValue,
      key_id: publicKeyData.key_id,
    });

    return {
      success: true,
      message: `Successfully added ${secretName} to GitHub Secrets. You can now redeploy.`,
    };
  } catch (error: any) {
    console.error("Failed to add GitHub secret:", error);
    return {
      success: false,
      message: "Failed to add secret",
      error: error.message || "An error occurred while adding the secret.",
    };
  }
}

/**
 * 환경 변수 에러를 자동으로 수정합니다.
 */
export async function fixEnvironmentVariableError(
  owner: string,
  repo: string,
  errorMessage: string,
  variableValue?: string
): Promise<QuickFixResult> {
  const variableName = detectMissingEnvironmentVariable(errorMessage);
  
  if (!variableName) {
    return {
      success: false,
      message: "Could not detect missing environment variable from error message.",
      error: "Invalid error message format",
    };
  }

  // 값이 제공되지 않은 경우 사용자에게 요청
  if (!variableValue) {
    return {
      success: false,
      message: `Please provide a value for ${variableName}.`,
      error: "Variable value required",
    };
  }

  // GitHub Secret 이름 결정 (NEXT_PUBLIC_ 변수는 그대로, 나머지는 매핑 가능)
  const secretName = variableName;

  return await addGitHubSecret(owner, repo, secretName, variableValue);
}

/**
 * Supabase URL을 가져옵니다 (환경 변수 추가용).
 */
export async function getSupabaseUrl(): Promise<string | null> {
  try {
    // 환경 변수에서 Supabase URL 가져오기
    const url = import.meta.env.VITE_SUPABASE_URL;
    if (url) {
      return url;
    }
    
    // 또는 클라이언트에서 가져오기 시도
    const { supabase } = await import("@/utils/supabase/client");
    // Supabase 클라이언트는 일반적으로 URL을 직접 노출하지 않으므로
    // 환경 변수를 우선적으로 사용
    return import.meta.env.VITE_SUPABASE_URL || null;
  } catch {
    return null;
  }
}

