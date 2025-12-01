// @ts-nocheck
/**
 * 프리뷰 배포 트리거 유틸리티
 * 
 * GitHub Actions를 통해 프리뷰 배포를 트리거합니다.
 */

import { supabase } from "@/utils/supabase/client";
import { Octokit } from "@octokit/rest";

export interface PreviewDeployResult {
  success: boolean;
  previewId?: string;
  previewUrl?: string;
  error?: string;
}

/**
 * 프로젝트에 대한 프리뷰 배포를 트리거합니다.
 * 
 * @param projectId - 프로젝트 ID
 * @param commitSha - 배포할 커밋 SHA (선택적)
 * @returns 프리뷰 배포 결과
 */
export async function triggerPreviewDeployment(
  projectId: string,
  commitSha?: string
): Promise<PreviewDeployResult> {
  try {
    // 1. 세션 확인
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user || !session?.provider_token) {
      return {
        success: false,
        error: "GitHub authentication required. Please log in with GitHub.",
      };
    }

    // 2. 프로젝트 정보 조회
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return {
        success: false,
        error: "Project not found.",
      };
    }

    // 3. GitHub 토큰 확인
    if (!session.provider_token) {
      return {
        success: false,
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 4. Octokit 초기화
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    // 5. 프리뷰 배포 레코드 생성 (DB에 먼저 저장)
    const previewUrl = `https://${session.user.id.replace(/-/g, '').substring(0, 8)}.nanum.online/${project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7일 후 만료

    const { data: previewDeployment, error: previewError } = await supabase
      .from("preview_deployments")
      .insert({
        project_id: projectId,
        user_id: session.user.id,
        commit_sha: commitSha || null,
        branch: project.default_branch || "main",
        preview_url: previewUrl,
        status: "pending",
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (previewError) {
      console.error("Error creating preview deployment record:", previewError);
      return {
        success: false,
        error: `Failed to create preview record: ${previewError.message}`,
      };
    }

    // 6. GitHub Actions 워크플로우 찾기
    const workflowPath = ".github/workflows/deploy.yml";
    let workflowId = "deploy.yml";

    try {
      const { data: workflowFile } = await octokit.repos.getContent({
        owner: project.repo_owner,
        repo: project.repo_name,
        path: workflowPath,
      });

      if (workflowFile && "path" in workflowFile) {
        workflowId = workflowFile.path;
      }
    } catch (error: any) {
      if (error.status !== 404) {
        console.warn("Failed to find workflow file:", error);
      }
    }

    // 7. Preview 배포를 위한 워크플로우 트리거
    // Preview 배포는 기존 워크플로우를 사용하되, preview 모드로 실행
    const targetBranch = commitSha 
      ? await findBranchForCommit(octokit, project.repo_owner, project.repo_name, commitSha)
      : project.default_branch || "main";
    
    try {
      // workflow_dispatch로 프리뷰 배포 트리거
      // inputs가 지원되지 않을 수 있으므로, inputs 없이도 동작하도록 처리
      const dispatchParams: any = {
        owner: project.repo_owner,
        repo: project.repo_name,
        workflow_id: workflowId,
        ref: targetBranch,
      };

      // commit_sha가 있으면 inputs에 추가 (워크플로우가 지원하는 경우)
      if (commitSha) {
        try {
          dispatchParams.inputs = {
            commit_sha: commitSha,
          };
        } catch {
          // inputs가 지원되지 않으면 무시
        }
      }

      await octokit.actions.createWorkflowDispatch(dispatchParams);
      
      // 프리뷰 배포 상태 업데이트
      await supabase
        .from("preview_deployments")
        .update({ status: "deploying" })
        .eq("id", previewDeployment.id);
    } catch (dispatchError: any) {
      console.warn("Failed to trigger preview workflow (non-critical):", dispatchError);
      // 워크플로우 트리거 실패해도 DB 레코드는 생성했으므로 계속 진행
      // 사용자가 수동으로 배포할 수 있음
    }

    // 8. 프로젝트의 preview_url 업데이트
    await supabase
      .from("projects")
      .update({ preview_url: previewUrl })
      .eq("id", projectId);

    return {
      success: true,
      previewId: previewDeployment.id,
      previewUrl: previewUrl,
    };
  } catch (error: any) {
    console.error("Error triggering preview deployment:", error);
    return {
      success: false,
      error: error.message || "Failed to trigger preview deployment",
    };
  }
}

/**
 * 커밋이 속한 브랜치를 찾습니다.
 */
async function findBranchForCommit(
  octokit: Octokit,
  owner: string,
  repo: string,
  commitSha: string
): Promise<string> {
  try {
    // Git 참조를 통해 커밋이 속한 브랜치 찾기
    const { data: refs } = await octokit.repos.listCommitRefs({
      owner,
      repo,
      ref: commitSha,
    });

    // 가장 최근 브랜치 반환
    if (refs && refs.length > 0) {
      const branch = refs.find(ref => ref.ref.startsWith('refs/heads/'));
      if (branch) {
        return branch.ref.replace('refs/heads/', '');
      }
    }

    // 실패 시 main 브랜치 기본값
    return "main";
  } catch (error) {
    console.warn("Could not find branch for commit, using default:", error);
    return "main";
  }
}

