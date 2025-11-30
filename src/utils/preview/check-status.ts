/**
 * 프리뷰 배포 상태 확인 유틸리티
 * 
 * GitHub Actions 워크플로우 상태를 확인하고 프리뷰 배포 상태를 업데이트합니다.
 */

import { supabase } from "@/utils/supabase/client";
import { Octokit } from "@octokit/rest";
import type { PreviewDeployment } from "./preview";
import { getWorkflowRunLogs } from "@/utils/github/workflow-logs";

/**
 * 프리뷰 배포 상태를 확인하고 업데이트합니다.
 */
export async function checkPreviewStatus(
  preview: PreviewDeployment
): Promise<{ updated: boolean; newStatus?: string; deploymentUrl?: string; error?: string }> {
  try {
    // 1. 세션 확인
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user || !session?.provider_token) {
      return { updated: false, error: "Authentication required" };
    }

    // 2. 프로젝트 정보 조회
    const { data: project } = await supabase
      .from("projects")
      .select("repo_owner, repo_name, deploy_target")
      .eq("id", preview.project_id)
      .single();

    if (!project) {
      return { updated: false, error: "Project not found" };
    }

    // 3. 이미 ready 상태면 확인 불필요
    if (preview.status === "ready") {
      return { updated: false };
    }

    // 4. GitHub Actions 워크플로우 상태 확인
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    try {
      // 최근 워크플로우 실행 내역 조회
      const { data: runs } = await octokit.actions.listWorkflowRunsForRepo({
        owner: project.repo_owner,
        repo: project.repo_name,
        per_page: 5, // 최근 5개 확인
      });

      // 프리뷰 배포 생성 시간 이후의 워크플로우 실행 찾기
      const previewCreatedAt = new Date(preview.created_at);
      const relevantRuns = runs.workflow_runs.filter(
        (run) => new Date(run.created_at) >= previewCreatedAt
      );

      if (relevantRuns.length === 0) {
        // 워크플로우가 아직 시작되지 않음
        return { updated: false };
      }

      // 가장 최근 워크플로우 실행 확인
      const latestRun = relevantRuns[0];

      // 5. 상태에 따라 업데이트
      let newStatus: string | undefined;
      let deploymentUrl: string | undefined;
      let errorMessage: string | undefined;

      if (latestRun.status === "completed") {
        if (latestRun.conclusion === "success") {
          // 배포 성공
          newStatus = "ready";
          
          // 이미 deployment_url이 있으면 사용
          if (preview.deployment_url) {
            deploymentUrl = preview.deployment_url;
          } else {
            // GitHub Actions 워크플로우 로그에서 배포 URL 추출 시도
            try {
              const { logs } = await getWorkflowRunLogs(
                project.repo_owner,
                project.repo_name,
                latestRun.id
              );
              
              if (logs) {
                // Vercel Preview URL 패턴 찾기: https://...vercel.app
                const vercelPattern = /https:\/\/[^\s]+\.vercel\.app/g;
                const vercelMatch = logs.match(vercelPattern);
                
                // Netlify Preview URL 패턴 찾기: https://...netlify.app
                const netlifyPattern = /https:\/\/[^\s]+\.netlify\.app/g;
                const netlifyMatch = logs.match(netlifyPattern);
                
                // Vercel URL 우선 사용
                if (vercelMatch && vercelMatch.length > 0) {
                  deploymentUrl = vercelMatch[vercelMatch.length - 1].trim();
                } else if (netlifyMatch && netlifyMatch.length > 0) {
                  deploymentUrl = netlifyMatch[netlifyMatch.length - 1].trim();
                }
              }
            } catch (logError) {
              console.warn("Failed to extract deployment URL from logs:", logError);
              // 로그 추출 실패는 무시하고 계속 진행
            }
          }
        } else {
          // 배포 실패
          newStatus = "failed";
          errorMessage = `Deployment failed. Conclusion: ${latestRun.conclusion}`;
        }
      } else if (
        latestRun.status === "in_progress" ||
        latestRun.status === "queued" ||
        latestRun.status === "waiting"
      ) {
        // 아직 진행 중
        if (preview.status !== "building" && preview.status !== "deploying") {
          newStatus = "building";
        }
      } else {
        // 기타 상태
        return { updated: false };
      }

      // 6. 상태 업데이트
      if (newStatus && newStatus !== preview.status) {
        const updateData: any = {
          status: newStatus,
          updated_at: new Date().toISOString(),
        };

        if (deploymentUrl) {
          updateData.deployment_url = deploymentUrl;
        }

        if (errorMessage) {
          updateData.error_message = errorMessage;
        }

        const { error: updateError } = await supabase
          .from("preview_deployments")
          .update(updateData)
          .eq("id", preview.id);

        if (updateError) {
          console.error("Failed to update preview status:", updateError);
          return { updated: false, error: updateError.message };
        }

        return {
          updated: true,
          newStatus,
          deploymentUrl,
        };
      }

      return { updated: false };
    } catch (githubError: any) {
      console.error("Error checking GitHub Actions status:", githubError);
      
      // GitHub API 에러가 발생했지만, 배포가 진행 중일 수 있으므로
      // 상태는 변경하지 않고 에러만 반환
      return {
        updated: false,
        error: githubError.message || "Failed to check deployment status",
      };
    }
  } catch (error: any) {
    console.error("Error checking preview status:", error);
    return {
      updated: false,
      error: error.message || "Failed to check preview status",
    };
  }
}

