import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { getWorkflowTemplate } from "@/lib/templates";
import { encodeBase64 } from "@/lib/base64";

export interface CreateWorkflowParams {
  owner: string;
  repo: string;
  defaultBranch: string;
  framework: string;
}

export interface CreateWorkflowResult {
  success: boolean;
  path?: string;
  error?: string;
}

/**
 * GitHub 리포지토리에 CI/CD 워크플로우 파일을 생성하거나 업데이트합니다.
 * 
 * @param params - 리포지토리 정보 및 프레임워크
 * @returns 생성/업데이트 결과
 * 
 * @example
 * ```typescript
 * const result = await createGitHubWorkflow({
 *   owner: "username",
 *   repo: "my-repo",
 *   defaultBranch: "main",
 *   framework: "Next.js"
 * });
 * 
 * if (result.success) {
 *   console.log(`Workflow created at ${result.path}`);
 * }
 * ```
 */
export async function createGitHubWorkflow(
  params: CreateWorkflowParams
): Promise<CreateWorkflowResult> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        success: false,
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. GitHub 토큰 확인
    const providerToken = session.provider_token;

    if (!providerToken) {
      return {
        success: false,
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 3. Octokit 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    // 4. 템플릿 가져오기
    const content = getWorkflowTemplate(params.framework);
    const path = ".github/workflows/deploy.yml";
    const message = "ci: setup DeployVibe automation pipeline 🚀";

    // 5. 파일 존재 여부 확인 (SHA 값을 얻기 위해)
    let sha: string | undefined;

    try {
      const { data: existingFile } = await octokit.repos.getContent({
        owner: params.owner,
        repo: params.repo,
        path,
      });

      // 파일이 존재하고 배열이 아닌 경우 (파일인 경우)
      if (!Array.isArray(existingFile) && existingFile.sha) {
        sha = existingFile.sha;
      }
    } catch (e: any) {
      // 파일이 없으면 무시 (새로 생성)
      // 404 에러는 정상적인 경우 (파일이 없는 경우)
      if (e.status !== 404) {
        console.warn("Failed to check existing file:", e);
      }
    }

    // 6. 파일 생성 또는 업데이트
    await octokit.repos.createOrUpdateFileContents({
      owner: params.owner,
      repo: params.repo,
      path,
      message,
        content: encodeBase64(content),
      branch: params.defaultBranch,
      ...(sha && { sha }), // 업데이트인 경우에만 SHA 포함
    });

    return {
      success: true,
      path,
    };
  } catch (error: any) {
    console.error("GitHub Workflow Creation Error:", error);

    // 에러 타입별 메시지 처리
    if (error.status === 404) {
      return {
        success: false,
        error: "Repository not found or access denied",
      };
    }

    if (error.status === 403) {
      return {
        success: false,
        error: "Access denied. Please check repository permissions.",
      };
    }

    if (error.status === 422) {
      return {
        success: false,
        error: "Invalid file content or branch name",
      };
    }

    return {
      success: false,
      error: error.message || "Failed to create workflow file",
    };
  }
}

/**
 * 리포지토리 URL에서 owner와 repo를 추출합니다.
 * 
 * @param repoUrl - GitHub repository URL (예: https://github.com/owner/repo)
 * @returns owner와 repo 정보
 */
export function parseRepoUrl(repoUrl: string): { owner: string; repo: string } | null {
  try {
    const patterns = [
      /github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?$/,
      /github\.com\/([^\/]+)\/([^\/]+)/,
    ];

    for (const pattern of patterns) {
      const match = repoUrl.match(pattern);
      if (match) {
        return { owner: match[1], repo: match[2] };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 리포지토리 정보와 프레임워크를 받아 워크플로우를 생성하는 편의 함수입니다.
 * 
 * @param repoUrl - GitHub repository URL
 * @param framework - 프레임워크 이름
 * @param defaultBranch - 기본 브랜치 (선택사항, 기본값: "main")
 * @returns 생성 결과
 */
export async function createWorkflowFromUrl(
  repoUrl: string,
  framework: string,
  defaultBranch: string = "main"
): Promise<CreateWorkflowResult> {
  const repoInfo = parseRepoUrl(repoUrl);

  if (!repoInfo) {
    return {
      success: false,
      error: "Invalid GitHub URL format",
    };
  }

  return createGitHubWorkflow({
    owner: repoInfo.owner,
    repo: repoInfo.repo,
    defaultBranch,
    framework,
  });
}

