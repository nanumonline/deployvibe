import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

/**
 * GitHub Actions Workflow 실행 상태
 */
export interface WorkflowStatus {
  status: "queued" | "in_progress" | "completed" | "waiting" | "requested" | null;
  conclusion: "success" | "failure" | "neutral" | "cancelled" | "skipped" | "timed_out" | "action_required" | null;
  html_url: string;
  duration: string | null;
  steps: Array<{
    name: string;
    status: "queued" | "in_progress" | "completed";
    conclusion: "success" | "failure" | "neutral" | "cancelled" | "skipped" | null;
  }>;
  commit_msg: string | null;
  run_id: number;
  created_at: string;
  updated_at: string;
  production_url?: string | null; // 배포 URL (Vercel 등)
}

/**
 * 프로젝트의 GitHub Actions 워크플로우 상태를 조회합니다.
 * 
 * @param projectId - 프로젝트 ID
 * @returns 워크플로우 실행 상태 정보
 * 
 * @example
 * ```typescript
 * const status = await getProjectWorkflowStatus("project-id");
 * if (status.status === "completed" && status.conclusion === "success") {
 *   console.log("Deployment successful!");
 * }
 * ```
 */
export async function getProjectWorkflowStatus(
  projectId: string
): Promise<{ status: WorkflowStatus | null; error?: string }> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        status: null,
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. GitHub 토큰 확인
    const providerToken = session.provider_token;

    if (!providerToken) {
      return {
        status: null,
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 3. 프로젝트 정보 가져오기
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return {
        status: null,
        error: "Project not found",
      };
    }

    // 4. GitHub API 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    try {
      // 5. 해당 Repo의 최근 Workflow 실행 내역 조회
      const { data: runs } = await octokit.actions.listWorkflowRunsForRepo({
        owner: project.repo_owner,
        repo: project.repo_name,
        per_page: 1, // 가장 최근 것 1개만
      });

      if (runs.workflow_runs.length === 0) {
        return {
          status: {
            status: null, // 워크플로우가 없으면 null
            conclusion: null,
            html_url: `https://github.com/${project.repo_owner}/${project.repo_name}/actions`,
            duration: null,
            steps: [],
            commit_msg: null,
            run_id: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        };
      }

      const latestRun = runs.workflow_runs[0];

      // 6. 실행 중인 Job의 세부 단계(Step) 조회 (로그용)
      let steps: WorkflowStatus["steps"] = [];
      try {
        const { data: jobs } = await octokit.actions.listJobsForWorkflowRun({
          owner: project.repo_owner,
          repo: project.repo_name,
          run_id: latestRun.id,
        });

        if (jobs.jobs.length > 0 && jobs.jobs[0].steps) {
          steps = jobs.jobs[0].steps.map((step) => ({
            name: step.name,
            status: step.status as "queued" | "in_progress" | "completed",
            conclusion: step.conclusion as "success" | "failure" | "neutral" | "cancelled" | "skipped" | null,
          }));
        }
      } catch (jobsError: any) {
        console.warn("Failed to fetch workflow jobs:", jobsError);
        // Jobs 조회 실패는 무시하고 계속 진행
      }

      // 7. Duration 계산
      const duration = latestRun.updated_at
        ? new Date(latestRun.updated_at).getTime() - new Date(latestRun.created_at).getTime()
        : null;

      // 8. ✅ 배포 성공 시 URL 추측 및 DB 업데이트
      let productionUrl = project.deployment_url || null;

      if (
        latestRun.conclusion === "success" &&
        latestRun.status === "completed" &&
        !productionUrl
      ) {
        // Vercel 기본 URL 추측: https://{repo-name}.vercel.app
        // ⚠️ 주의: 이는 추측된 URL이며, 실제 배포가 존재하지 않을 수 있습니다.
        // 실제 배포 URL은 Vercel 대시보드에서 확인하거나 Vercel API를 통해 가져와야 합니다.
        const repoName = project.repo_name
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "");

        const estimatedUrl = `https://${repoName}.vercel.app`;

        try {
          // DB 업데이트 (추측된 URL이지만, 사용자가 수동으로 수정할 수 있도록 저장)
          const { error: updateError } = await supabase
            .from("projects")
            .update({
              deployment_url: estimatedUrl,
              status: "deployed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", projectId);

          if (updateError) {
            console.error("Failed to update deployment URL in DB:", updateError);
          } else {
            console.log(`⚠️ Estimated deployment URL (may not exist): ${estimatedUrl}`);
            console.log("💡 Tip: Verify the URL in Vercel dashboard or update it manually if needed.");
            productionUrl = estimatedUrl;
          }
        } catch (updateError: any) {
          console.error("Error updating deployment URL:", updateError);
          // 업데이트 실패해도 계속 진행
        }
      }

      return {
        status: {
          status: latestRun.status as WorkflowStatus["status"],
          conclusion: latestRun.conclusion as WorkflowStatus["conclusion"],
          html_url: latestRun.html_url,
          duration: duration ? `${Math.floor(duration / 1000)}s` : null,
          steps,
          commit_msg: latestRun.head_commit?.message || null,
          run_id: latestRun.id,
          created_at: latestRun.created_at,
          updated_at: latestRun.updated_at,
          production_url: productionUrl, // 배포 URL 포함
        },
      };
    } catch (githubError: any) {
      console.error("GitHub API Error:", githubError);
      return {
        status: null,
        error: `GitHub API Error: ${githubError.message || "Unknown error"}`,
      };
    }
  } catch (error: any) {
    console.error("Error fetching workflow status:", error);
    return {
      status: null,
      error: error.message || "Failed to fetch workflow status",
    };
  }
}

/**
 * GitHub Actions 상태를 프로젝트 상태로 매핑합니다.
 * 
 * @param workflowStatus - GitHub Actions 워크플로우 상태
 * @returns 프로젝트 상태 문자열
 */
export function mapWorkflowStatusToProjectStatus(
  workflowStatus: WorkflowStatus | null
): "pending" | "deploying" | "deployed" | "failed" {
  if (!workflowStatus) {
    return "pending";
  }

  if (workflowStatus.status === "completed") {
    if (workflowStatus.conclusion === "success") {
      return "deployed";
    } else {
      return "failed";
    }
  }

  if (
    workflowStatus.status === "queued" ||
    workflowStatus.status === "in_progress" ||
    workflowStatus.status === "waiting" ||
    workflowStatus.status === "requested"
  ) {
    return "deploying";
  }

  return "pending";
}

