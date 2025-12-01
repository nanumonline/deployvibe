// @ts-nocheck
import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { decodeBase64 } from "@/lib/base64";
import { encodeBase64 } from "@/lib/base64";

export interface RedeployStep {
  id: string;
  label: string;
  status: "pending" | "in_progress" | "completed" | "failed";
}

export interface RedeployProgress {
  steps: RedeployStep[];
  currentStep: number;
  error?: string;
}

export interface RedeployResult {
  success: boolean;
  message?: string;
  error?: string;
  run_id?: number;
}

/**
 * 진행 상황 콜백 함수 타입
 */
export type ProgressCallback = (progress: RedeployProgress) => void;

/**
 * 프로젝트의 GitHub Actions 워크플로우를 강제로 다시 실행합니다 (진행 상황 포함).
 * 
 * @param projectId - 프로젝트 ID
 * @param onProgress - 진행 상황 콜백 함수
 * @returns 재배포 결과
 */
export async function redeployProjectWithProgress(
  projectId: string,
  onProgress?: ProgressCallback
): Promise<RedeployResult> {
  // 초기 단계 정의
  const steps: RedeployStep[] = [
    { id: "1", label: "Checking authentication...", status: "pending" },
    { id: "2", label: "Loading project information...", status: "pending" },
    { id: "3", label: "Finding workflow file...", status: "pending" },
    { id: "4", label: "Triggering GitHub Actions workflow...", status: "pending" },
    { id: "5", label: "Updating project status...", status: "pending" },
  ];

  const updateProgress = (stepIndex: number, status: RedeployStep["status"], error?: string) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      steps[stepIndex].status = status;
      
      // 이전 단계들을 completed로 설정
      for (let i = 0; i < stepIndex; i++) {
        if (steps[i].status !== "failed") {
          steps[i].status = "completed";
        }
      }
    }

    const currentStep = steps.findIndex(s => s.status === "in_progress" || s.status === "pending");
    onProgress?.({
      steps: [...steps],
      currentStep: currentStep >= 0 ? currentStep : steps.length,
      error,
    });
  };

  try {
    // Step 1: 세션 확인
    updateProgress(0, "in_progress");
    await new Promise(resolve => setTimeout(resolve, 300)); // UX를 위한 짧은 지연

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      updateProgress(0, "failed", "Unauthorized - Please log in first");
      return {
        success: false,
        error: "Unauthorized - Please log in first",
      };
    }
    updateProgress(0, "completed");

    // Step 2: GitHub 토큰 확인 및 프로젝트 정보 가져오기
    updateProgress(1, "in_progress");
    await new Promise(resolve => setTimeout(resolve, 300));

    let providerToken = session.provider_token;
    const provider = session.user?.app_metadata?.provider;

    if (!providerToken) {
      if (provider === "email") {
        const errorMessage = "GitHub token not found.\n\nYou are currently logged in with email. To redeploy projects, you need to log in with GitHub.\n\nEmail login does not provide access to GitHub repositories.";
        updateProgress(1, "failed", errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      }

      if (provider === "github") {
        // 토큰 갱신 시도
        updateProgress(1, "in_progress");
        const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshedSession?.provider_token) {
          providerToken = refreshedSession.provider_token;
          // 토큰 갱신 성공 시 계속 진행
        } else {
          const errorMessage = "GitHub token expired or not found.\n\nPlease log out and sign in again with GitHub to refresh your token.";
          updateProgress(1, "failed", errorMessage);
          return {
            success: false,
            error: errorMessage,
          };
        }
      } else {
        const errorMessage = "GitHub token not found.\n\nPlease log in with GitHub to redeploy projects.";
        updateProgress(1, "failed", errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      }
    }

    // 프로젝트 정보 가져오기
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      updateProgress(1, "failed", "Project not found");
      return {
        success: false,
        error: "Project not found",
      };
    }
    updateProgress(1, "completed");

    // Step 3: 워크플로우 파일 찾기
    updateProgress(2, "in_progress");
    await new Promise(resolve => setTimeout(resolve, 300));

    const octokit = new Octokit({
      auth: providerToken,
    });

    const defaultBranch = project.default_branch || "main";
    let workflowId: string | number = "deploy.yml";
    let workflowPath = ".github/workflows/deploy.yml";

    try {
      const { data: workflows } = await octokit.actions.listRepoWorkflows({
        owner: project.repo_owner,
        repo: project.repo_name,
      });

      const deployWorkflow = workflows.workflows.find(
        (wf) =>
          wf.name.includes("DeployVibe") ||
          wf.path === ".github/workflows/deploy.yml" ||
          wf.path.endsWith("deploy.yml")
      );

      if (deployWorkflow) {
        workflowId = deployWorkflow.id;
        workflowPath = deployWorkflow.path;
      }
    } catch (listError: any) {
      console.warn("Failed to list workflows, using filename as fallback:", listError);
    }

    // workflow_dispatch 확인 (간단히)
    try {
      const { data: workflowFile } = await octokit.repos.getContent({
        owner: project.repo_owner,
        repo: project.repo_name,
        path: workflowPath,
        ref: defaultBranch,
      });

      if (!Array.isArray(workflowFile) && workflowFile.content) {
        const content = decodeBase64(workflowFile.content);
        if (!content.includes('workflow_dispatch')) {
          // workflow_dispatch 자동 추가는 복잡하므로 건너뜀
          console.warn("workflow_dispatch not found in workflow file");
        }
      }
    } catch (fileError: any) {
      console.warn("Could not verify workflow file content:", fileError);
    }
    updateProgress(2, "completed");

    // Step 4: workflow_dispatch 이벤트 트리거
    updateProgress(3, "in_progress");
    await new Promise(resolve => setTimeout(resolve, 500)); // 트리거 전 약간의 지연

    try {
      await octokit.actions.createWorkflowDispatch({
        owner: project.repo_owner,
        repo: project.repo_name,
        workflow_id: workflowId,
        ref: defaultBranch,
      });
    } catch (githubError: any) {
      let errorMessage = "Failed to trigger workflow";
      
      if (githubError.status === 404) {
        errorMessage = `Workflow file not found. Please ensure ".github/workflows/deploy.yml" exists.`;
      } else if (githubError.status === 403) {
        errorMessage = "Access denied. Please check your GitHub repository permissions.";
      } else if (githubError.status === 422) {
        errorMessage = `The workflow file does not have workflow_dispatch enabled. Please add it manually.`;
      } else {
        errorMessage = githubError.message || "Unknown error";
      }

      updateProgress(3, "failed", errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    }
    updateProgress(3, "completed");

    // Step 5: 프로젝트 상태 업데이트
    updateProgress(4, "in_progress");
    await new Promise(resolve => setTimeout(resolve, 300));

    await supabase
      .from("projects")
      .update({ status: "deploying" })
      .eq("id", projectId);

    updateProgress(4, "completed");

    return {
      success: true,
      message: "Deployment triggered successfully",
    };
  } catch (error: any) {
    console.error("Error triggering redeploy:", error);
    const currentStep = steps.findIndex(s => s.status === "in_progress");
    if (currentStep >= 0) {
      updateProgress(currentStep, "failed", error.message || "Failed to trigger redeployment");
    }
    return {
      success: false,
      error: error.message || "Failed to trigger redeployment",
    };
  }
}

