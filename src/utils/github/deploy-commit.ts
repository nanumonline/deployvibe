// @ts-nocheck
import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

/**
 * 특정 커밋으로 배포하는 결과
 */
export interface DeployCommitResult {
  success: boolean;
  message?: string;
  error?: string;
  run_id?: number;
}

/**
 * 특정 커밋으로 배포합니다.
 * 
 * @param projectId - 프로젝트 ID
 * @param commitSha - 배포할 커밋 SHA
 * @param branch - 브랜치 이름 (기본값: 프로젝트의 default_branch)
 * @returns 배포 결과
 */
export async function deployCommit(
  projectId: string,
  commitSha: string,
  branch?: string
): Promise<DeployCommitResult> {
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

    // 2. GitHub 토큰 확인 및 갱신
    let providerToken = session.provider_token;
    const provider = session.user?.app_metadata?.provider;

    if (!providerToken) {
      if (provider === "email") {
        return {
          success: false,
          error: "GitHub token not found. Please log out and sign in with GitHub (not email).",
        };
      }

      if (provider === "github") {
        const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
        if (refreshedSession?.provider_token) {
          providerToken = refreshedSession.provider_token;
        } else {
          return {
            success: false,
            error: "GitHub token not found. Please log out and sign in again with GitHub.",
          };
        }
      }
    }

    // 3. 프로젝트 정보 가져오기
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return {
        success: false,
        error: "Project not found",
      };
    }

    // 4. 브랜치 결정
    const targetBranch = branch || project.default_branch || "main";

    // 5. GitHub API 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    // 6. 워크플로우 파일 찾기
    const workflowPath = ".github/workflows/deploy.yml";
    let workflowId: string | number = workflowPath; // 파일명으로 사용

    try {
      const { data: workflows } = await octokit.actions.listWorkflowsForRepo({
        owner: project.repo_owner,
        repo: project.repo_name,
      });

      const deployWorkflow = workflows.workflows.find(
        (w) => w.path === workflowPath
      );

      if (deployWorkflow) {
        workflowId = deployWorkflow.id;
      }
    } catch (workflowError: any) {
      console.warn("Could not find workflow ID, using file path instead:", workflowError);
      // workflow ID를 찾지 못해도 파일 경로로 시도
    }

    // 7. 커밋이 속한 브랜치 찾기
    // workflow_dispatch는 브랜치에서만 작동하므로 커밋이 속한 브랜치를 찾아야 함
    let targetBranchForDeploy = targetBranch;
    
    try {
      // 커밋 정보 가져오기 (커밋이 존재하는지 확인)
      await octokit.repos.getCommit({
        owner: project.repo_owner,
        repo: project.repo_name,
        ref: commitSha,
      });

      // 커밋이 포함된 브랜치 찾기
      // GitHub GraphQL API를 사용하는 것이 가장 정확하지만, REST API로도 가능
      // 모든 브랜치를 확인하여 커밋이 포함된 브랜치 찾기
      try {
        const { data: allBranches } = await octokit.repos.listBranches({
          owner: project.repo_owner,
          repo: project.repo_name,
          per_page: 100,
        });

        // 각 브랜치에서 커밋이 포함되어 있는지 확인
        for (const branch of allBranches) {
          try {
            const { data: commits } = await octokit.repos.listCommits({
              owner: project.repo_owner,
              repo: project.repo_name,
              sha: branch.name,
              per_page: 100, // 최근 100개 커밋 확인
            });

            // 커밋 목록에서 찾고자 하는 커밋 SHA가 있는지 확인
            const commitFound = commits.some(c => c.sha === commitSha);
            
            if (commitFound) {
              // main 또는 master 브랜치 우선
              if (branch.name === 'main' || branch.name === 'master') {
                targetBranchForDeploy = branch.name;
                break;
              } else if (targetBranchForDeploy === targetBranch) {
                // 아직 찾지 못했으면 첫 번째 매칭 브랜치 사용
                targetBranchForDeploy = branch.name;
              }
            }
          } catch (branchError: any) {
            // 개별 브랜치 확인 실패는 무시하고 계속
            console.warn(`Failed to check branch ${branch.name}:`, branchError.message);
          }
        }

        if (targetBranchForDeploy !== targetBranch) {
          console.log(`Found commit ${commitSha.substring(0, 7)} in branch: ${targetBranchForDeploy}`);
        }
      } catch (branchesError: any) {
        console.warn("Could not find branch containing commit, using default branch:", branchesError);
      }
    } catch (commitError: any) {
      console.warn("Could not get commit details, using default branch:", commitError);
      // 커밋을 찾지 못해도 기본 브랜치로 계속 진행
    }

    // 8. 워크플로우 파일 내용 확인 (commit_sha input 지원 여부)
    // 기본 브랜치에서 워크플로우 파일 확인 (대부분의 경우 같은 내용)
    let supportsCommitInput = false;
    try {
      const { data: workflowFile } = await octokit.repos.getContent({
        owner: project.repo_owner,
        repo: project.repo_name,
        path: workflowPath,
        ref: targetBranchForDeploy, // 커밋이 속한 브랜치 또는 기본 브랜치
      });

      if (!Array.isArray(workflowFile) && workflowFile.content) {
        // Base64 디코딩
        const workflowContent = Buffer.from(workflowFile.content, 'base64').toString('utf-8');
        // commit_sha input이 정의되어 있는지 확인 (더 정확한 정규식)
        // inputs: 섹션 내에 commit_sha:가 있는지 확인
        const hasInputs = /workflow_dispatch\s*:[\s\S]*?inputs\s*:/i.test(workflowContent);
        const hasCommitSha = /commit_sha\s*:/i.test(workflowContent);
        supportsCommitInput = hasInputs && hasCommitSha;
      }
    } catch (fileError: any) {
      console.warn("Could not check workflow file for commit_sha input support:", fileError);
      // 파일 확인 실패 시 input 전달하지 않음 (안전) - 422 에러 방지
    }

    // 9. 워크플로우 트리거
    // 워크플로우 파일에 commit_sha input이 정의되어 있으면 전달, 없으면 전달하지 않음
    const dispatchParams: any = {
      owner: project.repo_owner,
      repo: project.repo_name,
      workflow_id: workflowId,
      ref: targetBranchForDeploy, // 커밋이 속한 브랜치 또는 기본 브랜치
    };

    // 워크플로우가 commit_sha input을 지원하는 경우에만 전달
    if (supportsCommitInput) {
      dispatchParams.inputs = {
        commit_sha: commitSha,
      };
      console.log(`Using commit_sha input: ${commitSha.substring(0, 7)}`);
    } else {
      console.log('Workflow does not support commit_sha input, deploying latest commit from branch');
    }

    await octokit.actions.createWorkflowDispatch(dispatchParams);

    // 8. 프로젝트 상태 업데이트
    await supabase
      .from("projects")
      .update({ status: "deploying" })
      .eq("id", projectId);

    return {
      success: true,
      message: `Deployment triggered for commit ${commitSha.substring(0, 7)}`,
    };
  } catch (error: any) {
    console.error("Error deploying commit:", error);

    if (error.status === 404) {
      return {
        success: false,
        error: `Workflow file not found. Please ensure "${workflowPath}" exists in the repository.`,
      };
    }

    if (error.status === 403) {
      return {
        success: false,
        error: "Access denied. Please check your GitHub repository permissions.",
      };
    }

    return {
      success: false,
      error: error.message || "Failed to deploy commit",
    };
  }
}

/**
 * 이전 성공한 배포로 롤백합니다.
 * 
 * @param projectId - 프로젝트 ID
 * @returns 롤백 결과
 */
export async function rollbackDeployment(
  projectId: string
): Promise<DeployCommitResult> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session || !session.provider_token) {
      return {
        success: false,
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. 프로젝트 정보 가져오기
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return {
        success: false,
        error: "Project not found",
      };
    }

    // 3. GitHub API 초기화
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    // 4. 최근 성공한 워크플로우 실행 찾기
    const { data: runs } = await octokit.actions.listWorkflowRunsForRepo({
      owner: project.repo_owner,
      repo: project.repo_name,
      per_page: 50, // 최근 50개 실행 확인
      status: "completed",
      conclusion: "success",
    });

    if (runs.workflow_runs.length === 0) {
      return {
        success: false,
        error: "No successful deployments found to rollback to.",
      };
    }

    // 5. 현재 실행 중인 배포 제외하고 가장 최근 성공한 배포 찾기
    // (현재 실행이 두 번째로 최근이면 세 번째 것을 사용)
    const successfulRuns = runs.workflow_runs.filter(
      (run) => run.conclusion === "success"
    );

    if (successfulRuns.length < 2) {
      return {
        success: false,
        error: "Need at least 2 successful deployments to perform a rollback.",
      };
    }

    // 6. 두 번째로 최근 성공한 배포 선택 (첫 번째는 현재 배포일 수 있음)
    const rollbackRun = successfulRuns[1];
    const rollbackCommitSha = rollbackRun.head_sha;

    // 7. 해당 커밋으로 배포
    return await deployCommit(projectId, rollbackCommitSha, rollbackRun.head_branch || project.default_branch);
  } catch (error: any) {
    console.error("Error rolling back deployment:", error);
    return {
      success: false,
      error: error.message || "Failed to rollback deployment",
    };
  }
}

