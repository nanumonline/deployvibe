// @ts-nocheck
import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { decodeBase64 } from "@/lib/base64";
import { encodeBase64 } from "@/lib/base64";

/**
 * 재배포 결과
 */
export interface RedeployResult {
  success: boolean;
  message?: string;
  error?: string;
  run_id?: number;
}

/**
 * 프로젝트의 GitHub Actions 워크플로우를 강제로 다시 실행합니다.
 * 
 * @param projectId - 프로젝트 ID
 * @returns 재배포 결과
 * 
 * @example
 * ```typescript
 * const result = await redeployProject("project-id");
 * if (result.success) {
 *   console.log("Deployment triggered successfully!");
 * }
 * ```
 */
export async function redeployProject(
  projectId: string
): Promise<RedeployResult> {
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
      // 이메일 로그인인 경우
      if (provider === "email") {
        return {
          success: false,
          error: "GitHub token not found. Please log out and sign in with GitHub (not email) to redeploy projects.",
        };
      }
      
      // GitHub로 로그인했지만 토큰이 없는 경우 (토큰 갱신 시도)
      if (provider === "github") {
        // 세션 갱신 시도
        const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshedSession?.provider_token) {
          // 토큰 갱신 성공, 갱신된 토큰 사용
          providerToken = refreshedSession.provider_token;
        } else {
          return {
            success: false,
            error: "GitHub token not found. Please log out and sign in again with GitHub.",
          };
        }
      } else {
        return {
          success: false,
          error: "GitHub token not found. Please log in with GitHub.",
        };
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

    // 4. GitHub API 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    try {
      // 5. 워크플로우 ID 조회 및 workflow_dispatch 확인
      const defaultBranch = project.default_branch || "main";
      
      // 먼저 워크플로우 목록을 조회하여 정확한 ID 찾기
      let workflowId: string | number = "deploy.yml"; // 기본값
      let workflowPath = ".github/workflows/deploy.yml";
      
      try {
        const { data: workflows } = await octokit.actions.listRepoWorkflows({
          owner: project.repo_owner,
          repo: project.repo_name,
        });

        // "deploy.yml" 또는 "DeployVibe" 이름을 가진 워크플로우 찾기
        const deployWorkflow = workflows.workflows.find(
          (wf) =>
            wf.name.includes("DeployVibe") ||
            wf.path === ".github/workflows/deploy.yml" ||
            wf.path.endsWith("deploy.yml")
        );

        if (deployWorkflow) {
          workflowId = deployWorkflow.id; // 숫자 ID 사용 (더 안정적)
          workflowPath = deployWorkflow.path;
          console.log(`Found workflow: ${deployWorkflow.name} (ID: ${workflowId}, Path: ${workflowPath})`);
        } else {
          // 워크플로우를 찾지 못하면 파일명 사용 시도
          console.warn("Workflow not found in list, using filename as fallback");
        }
      } catch (listError: any) {
        console.warn("Failed to list workflows, using filename as fallback:", listError);
        // 목록 조회 실패 시 파일명 사용
      }

      // 워크플로우 파일 내용 확인 (workflow_dispatch가 있는지)
      try {
        const { data: workflowFile } = await octokit.repos.getContent({
          owner: project.repo_owner,
          repo: project.repo_name,
          path: workflowPath,
          ref: defaultBranch,
        });

        if (!Array.isArray(workflowFile) && workflowFile.content && workflowFile.sha) {
          // Base64 디코딩
          const content = decodeBase64(workflowFile.content);
          
          // workflow_dispatch가 있는지 확인
          if (!content.includes('workflow_dispatch')) {
            // workflow_dispatch가 없으면 자동으로 추가 시도
            console.log("workflow_dispatch not found, attempting to add it...");
            
            // YAML 파일에서 `on:` 섹션 찾기 및 수정
            const lines = content.split('\n');
            let onSectionIndex = -1;
            let insertIndex = -1;
            
            for (let i = 0; i < lines.length; i++) {
              if (lines[i].trim().startsWith('on:') && onSectionIndex === -1) {
                onSectionIndex = i;
              }
              if (onSectionIndex !== -1 && (lines[i].trim().startsWith('push:') || lines[i].trim().startsWith('pull_request:'))) {
                // push 또는 pull_request 다음 줄을 찾음
                let j = i + 1;
                while (j < lines.length && (lines[j].trim().startsWith('  ') || lines[j].trim() === '')) {
                  j++;
                }
                insertIndex = j;
                break;
              }
            }
            
            if (onSectionIndex !== -1 && insertIndex !== -1) {
              // workflow_dispatch 추가
              const updatedLines = [
                ...lines.slice(0, insertIndex),
                '  workflow_dispatch: # 수동 실행 지원',
                ...lines.slice(insertIndex)
              ];
              const updatedContent = updatedLines.join('\n');
              
              try {
                // 업데이트된 워크플로우 파일 커밋
                await octokit.repos.createOrUpdateFileContents({
                  owner: project.repo_owner,
                  repo: project.repo_name,
                  path: workflowPath,
                  message: "ci: add workflow_dispatch for manual redeployment",
                  content: encodeBase64(updatedContent),
                  branch: defaultBranch,
                  sha: workflowFile.sha,
                });
                
                console.log("✅ Successfully added workflow_dispatch to workflow file");
                // 워크플로우가 업데이트되었으므로 잠시 대기 후 다시 시도
                await new Promise(resolve => setTimeout(resolve, 1000));
              } catch (updateError: any) {
                console.error("Failed to update workflow file:", updateError);
                // 업데이트 실패 시 사용자에게 안내
                return {
                  success: false,
                  error: `The workflow file does not support manual dispatch.\n\n` +
                    `**We tried to add it automatically, but failed.**\n\n` +
                    `**Please add it manually:**\n` +
                    `1. Go to: https://github.com/${project.repo_owner}/${project.repo_name}/blob/${defaultBranch}/${workflowPath}\n` +
                    `2. Click "Edit" (pencil icon)\n` +
                    `3. Add \`workflow_dispatch:\` under \`on:\`:\n` +
                    `   \`\`\`yaml\n` +
                    `   on:\n` +
                    `     push:\n` +
                    `       branches: [main]\n` +
                    `     workflow_dispatch:  # Add this\n` +
                    `   \`\`\`\n` +
                    `4. Commit changes, then try again`,
                };
              }
            } else {
              // YAML 구조를 파싱할 수 없으면 사용자에게 안내
              return {
                success: false,
                error: `The workflow file does not support manual dispatch.\n\n` +
                  `**Please add \`workflow_dispatch:\` under the \`on:\` section manually.**\n\n` +
                  `**Steps:**\n` +
                  `1. Go to: https://github.com/${project.repo_owner}/${project.repo_name}/blob/${defaultBranch}/${workflowPath}\n` +
                  `2. Click "Edit" and add \`workflow_dispatch:\` under \`on:\`\n` +
                  `3. Commit, then try redeploying again`,
              };
            }
          }
        }
      } catch (fileError: any) {
        // 파일 확인 실패는 무시하고 계속 진행 (워크플로우는 있을 수 있음)
        console.warn("Could not verify workflow file content:", fileError);
      }

      // 6. workflow_dispatch 이벤트 트리거
      await octokit.actions.createWorkflowDispatch({
        owner: project.repo_owner,
        repo: project.repo_name,
        workflow_id: workflowId, // 워크플로우 ID 또는 파일명
        ref: defaultBranch, // 프로젝트의 기본 브랜치 사용
      });

      // 6. 프로젝트 상태를 "deploying"으로 업데이트
      await supabase
        .from("projects")
        .update({ status: "deploying" })
        .eq("id", projectId);

      return {
        success: true,
        message: "Deployment triggered successfully",
      };
    } catch (githubError: any) {
      console.error("GitHub API Error:", githubError);

      // 더 구체적인 에러 메시지
      if (githubError.status === 404) {
        return {
          success: false,
          error: `Workflow file not found. Please ensure ".github/workflows/deploy.yml" exists in the repository.`,
        };
      }

      if (githubError.status === 403) {
        return {
          success: false,
          error: "Access denied. Please check your GitHub repository permissions.",
        };
      }

      if (githubError.status === 422) {
        // 422는 보통 workflow_dispatch가 워크플로우에 없거나, 잘못된 workflow_id일 때 발생
        const errorDetails = githubError.response?.data || {};
        console.error("422 Error details:", errorDetails);
        
        return {
          success: false,
          error: `Cannot trigger workflow (422 Unprocessable Entity).\n\n` +
            `**Most likely cause:** The workflow file does not have \`workflow_dispatch:\` enabled.\n\n` +
            `**How to fix:**\n` +
            `1. Open: https://github.com/${project.repo_owner}/${project.repo_name}/blob/${defaultBranch}/.github/workflows/deploy.yml\n` +
            `2. Click "Edit" (pencil icon)\n` +
            `3. Add \`workflow_dispatch:\` under \`on:\`:\n` +
            `   \`\`\`yaml\n` +
            `   on:\n` +
            `     push:\n` +
            `       branches: [main]\n` +
            `     workflow_dispatch:  # ← Add this line\n` +
            `   \`\`\`\n` +
            `4. Commit changes\n` +
            `5. Try redeploying again\n\n` +
            `**Alternative:** Create a new project - it will automatically include \`workflow_dispatch:\`.`,
        };
      }

      return {
        success: false,
        error: `GitHub API Error: ${githubError.message || "Unknown error"}`,
      };
    }
  } catch (error: any) {
    console.error("Error triggering redeploy:", error);
    return {
      success: false,
      error: error.message || "Failed to trigger redeployment",
    };
  }
}

