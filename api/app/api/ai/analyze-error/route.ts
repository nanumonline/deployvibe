import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, getSupabaseSession } from "@/utils/supabase";
import { analyzeErrorAndSuggestFix, analyzeWorkflowLogs } from "@/lib/gemini";
import { Octokit } from "@octokit/rest";

/**
 * 에러 분석 및 수정 제안 API
 * POST /api/ai/analyze-error
 */
export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const authHeader = request.headers.get("authorization");
    const { session, user } = await getSupabaseSession(authHeader);

    if (!session || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. 요청 본문 파싱
    const body = await request.json();
    const {
      errorMessage,
      projectId,
      runId, // GitHub Actions run ID
      context, // { framework, deployTarget, repositoryUrl, logs }
    } = body;

    if (!errorMessage) {
      return NextResponse.json(
        { success: false, error: "errorMessage is required" },
        { status: 400 }
      );
    }

    // 3. Supabase 클라이언트 초기화
    const supabase = createSupabaseServerClient();

    // 4. 프로젝트 정보 가져오기 (컨텍스트에 필요)
    let project: any = null;
    let workflowLogs = "";

    if (projectId) {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

      if (data) {
        project = data;
      }
    }

    // 5. GitHub Actions 로그 가져오기 (runId가 있는 경우)
    if (runId && project) {
      try {
        // NOTE:
        // getSupabaseSession() 에서 반환하는 session 타입에는 provider_token 필드가
        // 정식으로 정의되어 있지 않습니다.
        // 과거 Supabase 세션(user_metadata 등)에 포함되던 provider_token 을
        // 그대로 재사용하던 흐름의 잔재라서, 현재는 존재하지 않을 수 있습니다.
        //
        // - 타입 에러를 피하기 위해 session 을 any 로 캐스팅
        // - 실제로 값이 없으면 if (providerToken) 에서 걸러지고,
        //   워크플로우 로그 없이도 에러 분석은 정상 동작합니다.
        const providerToken = (session as any)?.provider_token as string | undefined;
        if (providerToken) {
          const octokit = new Octokit({ auth: providerToken });

          try {
            // 워크플로우 실행의 로그 다운로드
            const { data: logData } = await octokit.actions.downloadWorkflowRunLogs({
              owner: project.repo_owner,
              repo: project.repo_name,
              run_id: parseInt(runId),
            });

            // 로그는 ArrayBuffer이므로 텍스트로 변환
            if (logData instanceof ArrayBuffer) {
              workflowLogs = new TextDecoder().decode(logData);
            } else if (typeof logData === "string") {
              workflowLogs = logData;
            }
          } catch (logError: any) {
            console.warn("Failed to fetch workflow logs:", logError);
            // 로그 가져오기 실패는 무시하고 계속 진행
          }
        }
      } catch (error: any) {
        console.warn("Failed to initialize GitHub client for logs:", error);
      }
    }

    // 6. 컨텍스트 정보 구성
    const fullContext = {
      framework: context?.framework || project?.framework,
      deployTarget: context?.deployTarget || project?.deploy_target,
      repositoryUrl: context?.repositoryUrl || 
        (project ? `https://github.com/${project.repo_owner}/${project.repo_name}` : undefined),
      logs: context?.logs || workflowLogs,
    };

    // 7. Gemini API로 에러 분석
    let analysis;
    
    try {
      if (workflowLogs && workflowLogs.length > 100) {
        // 로그가 있는 경우 로그 분석
        analysis = await analyzeWorkflowLogs(workflowLogs, {
          framework: fullContext.framework,
          deployTarget: fullContext.deployTarget,
        });
      } else {
        // 로그가 없는 경우 에러 메시지 분석
        analysis = await analyzeErrorAndSuggestFix(errorMessage, fullContext);
      }
    } catch (geminiError: any) {
      console.error("Gemini analysis failed:", geminiError);
      // Gemini API 실패 시에도 분석 결과 반환 (fallback 메시지 포함)
      analysis = {
        analysis: geminiError.message || "AI 분석 중 오류가 발생했습니다.",
        suggestions: [
          "API 서버 로그를 확인하세요 (터미널에서 에러 메시지 확인)",
          "Gemini API 키가 올바르게 설정되었는지 확인하세요",
          "원본 에러 메시지를 직접 검색하여 해결 방법을 찾아보세요",
        ],
        fixSteps: [
          "1. API 서버 터미널에서 에러 로그 확인",
          "2. api/.env.local에 GEMINI_API_KEY 설정 확인",
          "3. 에러 메시지를 검색 엔진에서 검색",
        ],
      };
    }

    return NextResponse.json({
      success: true,
      analysis: analysis.analysis,
      suggestions: analysis.suggestions,
      fixSteps: analysis.fixSteps,
    });
  } catch (error: any) {
    console.error("Error analyzing error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to analyze error",
      },
      { status: 500 }
    );
  }
}

// CORS preflight는 next.config.js의 전역 설정으로 처리됩니다.
// OPTIONS 핸들러를 제거하여 헤더 중복 문제를 방지합니다.

