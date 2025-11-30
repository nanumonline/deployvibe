import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { encryptSecret } from "@/lib/github-secret";
import { getWorkflowTemplate } from "@/lib/templates";

export interface CreateProjectParams {
  repo: {
    owner: string;
    name: string;
    default_branch: string;
    url: string; // e.g., https://github.com/owner/name
  };
  framework: string;
  envs?: Record<string, string>; // e.g., { VERCEL_TOKEN: "..." }
  deploy_target?: string; // e.g., "vercel"
}

export interface CreateProjectResult {
  success: boolean;
  projectId?: string;
  error?: string;
}

/**
 * 프로젝트 생성 통합 함수
 * 
 * 다음 작업을 한 번에 수행합니다:
 * 1. GitHub Repo의 Public Key 가져오기
 * 2. Secret 암호화 및 업로드 (VERCEL_TOKEN 등)
 * 3. 워크플로우 파일 생성 (.github/workflows/deploy.yml)
 * 4. Supabase DB에 프로젝트 정보 저장
 * 
 * @param params - 프로젝트 생성 파라미터
 * @returns 생성 결과
 * 
 * @example
 * ```typescript
 * const result = await createProject({
 *   repo: {
 *     owner: "username",
 *     name: "my-repo",
 *     default_branch: "main",
 *     url: "https://github.com/username/my-repo"
 *   },
 *   framework: "Next.js",
 *   envs: {
 *     VERCEL_TOKEN: "vercel-token-value"
 *   },
 *   deploy_target: "vercel"
 * });
 * 
 * if (result.success) {
 *   console.log(`Project created with ID: ${result.projectId}`);
 * }
 * ```
 */
export async function createProject(
  params: CreateProjectParams
): Promise<CreateProjectResult> {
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

    // 4. GitHub Repo의 Public Key 가져오기 (암호화용)
    let publicKey: { key_id: string; key: string } | null = null;

    if (params.envs && Object.keys(params.envs).length > 0) {
      try {
        const { data } = await octokit.actions.getRepoPublicKey({
          owner: params.repo.owner,
          repo: params.repo.name,
        });

        publicKey = {
          key_id: data.key_id,
          key: data.key,
        };
      } catch (error: any) {
        // Public Key 가져오기 실패 시 Secret 설정 건너뛰기
        console.warn("Failed to get repository public key:", error);
        // Secret 설정은 선택사항이므로 계속 진행
      }
    }

    // 5. Secret 암호화 및 업로드
    if (publicKey && params.envs) {
      for (const [secretName, secretValue] of Object.entries(params.envs)) {
        try {
          const encryptedValue = await encryptSecret(publicKey.key, secretValue);

          await octokit.actions.createOrUpdateRepoSecret({
            owner: params.repo.owner,
            repo: params.repo.name,
            secret_name: secretName,
            encrypted_value: encryptedValue,
            key_id: publicKey.key_id,
          });
        } catch (error: any) {
          // 보안: 토큰 값은 로그에 기록하지 않음
          console.error(`Failed to set secret ${secretName}:`, {
            message: error.message,
            status: error.status,
            // secretValue는 절대 로깅하지 않음
          });
          // Secret 설정 실패는 경고만 하고 계속 진행
          // (워크플로우 생성과 DB 저장은 계속 진행)
        }
      }
    }

    // 6. 워크플로우 파일 생성
    let workflowSha: string | undefined;

    try {
      // 기존 파일 확인
      try {
        const { data: existingFile } = await octokit.repos.getContent({
          owner: params.repo.owner,
          repo: params.repo.name,
          path: ".github/workflows/deploy.yml",
        });

        if (!Array.isArray(existingFile) && existingFile.sha) {
          workflowSha = existingFile.sha;
        }
      } catch (e: any) {
        // 파일이 없으면 무시 (새로 생성)
        if (e.status !== 404) {
          console.warn("Failed to check existing workflow file:", e);
        }
      }

      // 워크플로우 템플릿 가져오기
      const content = getWorkflowTemplate(params.framework);

      // 파일 생성 또는 업데이트
      await octokit.repos.createOrUpdateFileContents({
        owner: params.repo.owner,
        repo: params.repo.name,
        path: ".github/workflows/deploy.yml",
        message: "ci: setup DeployVibe automation pipeline 🚀",
        content: Buffer.from(content).toString("base64"),
        branch: params.repo.default_branch,
        ...(workflowSha && { sha: workflowSha }),
      });
    } catch (error: any) {
      console.error("Failed to create workflow file:", error);
      // 워크플로우 생성 실패는 에러로 처리 (중요한 단계)
      throw new Error(`Failed to create workflow file: ${error.message || "Unknown error"}`);
    }

    // 7. Supabase DB에 프로젝트 정보 저장
    const { data: project, error: dbError } = await supabase
      .from("projects")
      .insert({
        user_id: session.user.id,
        name: params.repo.name,
        repo_url: params.repo.url,
        repo_owner: params.repo.owner,
        repo_name: params.repo.name,
        framework: params.framework,
        deploy_target: params.deploy_target || "vercel",
        default_branch: params.repo.default_branch,
        // 실제 배포 URL은 나중에 업데이트 (Vercel API 연동 시)
        status: "pending", // 초기 상태
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      throw new Error(`Failed to save project to database: ${dbError.message}`);
    }

    return {
      success: true,
      projectId: project.id,
    };
  } catch (error: any) {
    console.error("Project Creation Error:", error);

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

    return {
      success: false,
      error: error.message || "Failed to create project",
    };
  }
}

/**
 * 리포지토리 URL과 분석 결과를 받아 프로젝트를 생성하는 편의 함수입니다.
 * 
 * @param repoUrl - GitHub repository URL
 * @param analysisResult - 리포지토리 분석 결과
 * @param envs - 환경 변수 (선택사항)
 * @param deployTarget - 배포 대상 (기본값: "vercel")
 * @returns 생성 결과
 */
export async function createProjectFromAnalysis(
  repoUrl: string,
  analysisResult: {
    repo: {
      full_name: string;
      default_branch: string;
    };
    analysis: {
      framework: string;
    };
  },
  envs?: Record<string, string>,
  deployTarget: string = "vercel"
): Promise<CreateProjectResult> {
  // URL에서 owner와 name 추출
  const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?\/?$/);
  
  if (!match) {
    return {
      success: false,
      error: "Invalid GitHub URL format",
    };
  }

  const [, owner, name] = match;

  return createProject({
    repo: {
      owner,
      name,
      default_branch: analysisResult.repo.default_branch || "main",
      url: repoUrl,
    },
    framework: analysisResult.analysis.framework,
    envs,
    deploy_target: deployTarget,
  });
}

