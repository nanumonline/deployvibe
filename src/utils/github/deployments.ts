import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

/**
 * 배포 정보 인터페이스
 */
export interface Deployment {
  id: string; // workflow run ID
  project: string; // 프로젝트 이름
  projectId: string; // 프로젝트 ID
  status: "success" | "building" | "failed" | "pending";
  time: string; // 상대 시간 (예: "2m ago")
  commit: string; // 커밋 메시지
  duration: string; // 실행 시간 (예: "1m 23s")
  url?: string; // 배포 URL
  html_url: string; // GitHub Actions URL
  created_at: string; // ISO 날짜
  updated_at: string; // ISO 날짜
  branch: string; // 브랜치 이름
  actor: string; // 실행한 사용자
}

/**
 * 모든 프로젝트의 배포 내역을 가져옵니다.
 * 
 * @returns 배포 내역 배열 (최신순)
 */
export async function getAllDeployments(): Promise<{
  deployments: Deployment[];
  error?: string;
}> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        deployments: [],
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. GitHub 토큰 확인
    const providerToken = session.provider_token;
    const provider = session.user?.app_metadata?.provider;

    if (!providerToken) {
      // 이메일 로그인인 경우
      if (provider === "email") {
        return {
          deployments: [],
          error: "GitHub token not found. Please log out and sign in with GitHub (not email) to view deployment history.",
        };
      }
      
      // GitHub로 로그인했지만 토큰이 없는 경우 (토큰 갱신 시도)
      if (provider === "github") {
        // 세션 갱신 시도
        const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshedSession?.provider_token) {
          // 토큰 갱신 성공, 재시도하지 않고 현재 호출은 실패로 반환
          // 다음 호출에서 자동으로 갱신된 토큰 사용
          return {
            deployments: [],
            error: "GitHub token refreshed. Please refresh the page.",
          };
        }
        
        return {
          deployments: [],
          error: "GitHub token not found. Please log out and sign in again with GitHub.",
        };
      }
      
      return {
        deployments: [],
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    // 3. 사용자의 모든 프로젝트 가져오기
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    if (projectsError) {
      return {
        deployments: [],
        error: `Failed to fetch projects: ${projectsError.message}`,
      };
    }

    if (!projects || projects.length === 0) {
      return {
        deployments: [],
      };
    }

    // 4. GitHub API 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    // 5. 각 프로젝트의 워크플로우 실행 내역 조회
    const allDeployments: Deployment[] = [];
    const seenRunIds = new Set<number>(); // 중복 제거를 위한 Set

    for (const project of projects) {
      try {
        const { data: runs } = await octokit.actions.listWorkflowRunsForRepo({
          owner: project.repo_owner,
          repo: project.repo_name,
          per_page: 10, // 프로젝트당 최대 10개
        });

        for (const run of runs.workflow_runs) {
          // 중복 체크: 같은 run.id가 이미 있으면 건너뛰기
          if (seenRunIds.has(run.id)) {
            continue;
          }
          seenRunIds.add(run.id);

          // Duration 계산
          const durationMs =
            new Date(run.updated_at).getTime() - new Date(run.created_at).getTime();
          const durationSeconds = Math.floor(durationMs / 1000);
          let durationStr = "";
          if (durationSeconds < 60) {
            durationStr = `${durationSeconds}s`;
          } else if (durationSeconds < 3600) {
            const minutes = Math.floor(durationSeconds / 60);
            const seconds = durationSeconds % 60;
            durationStr = `${minutes}m ${seconds}s`;
          } else {
            const hours = Math.floor(durationSeconds / 3600);
            const minutes = Math.floor((durationSeconds % 3600) / 60);
            durationStr = `${hours}h ${minutes}m`;
          }

          // 상대 시간 계산
          const timeAgo = getTimeAgo(run.created_at);

          // 상태 매핑
          let status: "success" | "building" | "failed" | "pending" = "pending";
          if (run.status === "completed") {
            status = run.conclusion === "success" ? "success" : "failed";
          } else if (
            run.status === "in_progress" ||
            run.status === "queued" ||
            run.status === "waiting" ||
            run.status === "requested"
          ) {
            status = "building";
          }

          allDeployments.push({
            id: run.id.toString(),
            project: project.name,
            projectId: project.id,
            status,
            time: timeAgo,
            commit: run.head_commit?.message || "No commit message",
            duration: durationStr || "N/A",
            url: project.deployment_url || undefined,
            html_url: run.html_url,
            created_at: run.created_at,
            updated_at: run.updated_at,
            branch: run.head_branch || project.default_branch || "main",
            actor: run.actor?.login || "Unknown",
          });
        }
      } catch (error: any) {
        console.warn(
          `Failed to fetch deployments for project ${project.name}:`,
          error
        );
        // 개별 프로젝트 실패는 무시하고 계속 진행
      }
    }

    // 6. 최신순으로 정렬
    allDeployments.sort((a, b) => {
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return {
      deployments: allDeployments,
    };
  } catch (error: any) {
    console.error("Error fetching deployments:", error);
    return {
      deployments: [],
      error: error.message || "Failed to fetch deployments",
    };
  }
}

/**
 * 상대 시간 문자열을 반환합니다 (예: "2m ago", "3h ago")
 */
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600)
    return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

