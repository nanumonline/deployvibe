import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

/**
 * 커밋 정보 인터페이스
 */
export interface Commit {
  sha: string; // 커밋 SHA
  message: string; // 커밋 메시지
  author: string; // 작성자 이름
  authorAvatar?: string; // 작성자 아바타 URL
  date: string; // 커밋 날짜 (ISO)
  url: string; // GitHub 커밋 URL
  branch?: string; // 브랜치 이름
}

/**
 * 프로젝트의 커밋 히스토리를 가져옵니다.
 * 
 * @param projectId - 프로젝트 ID
 * @param branch - 브랜치 이름 (기본값: 프로젝트의 default_branch)
 * @param perPage - 가져올 커밋 수 (기본값: 30)
 * @returns 커밋 배열 (최신순)
 */
export async function getProjectCommits(
  projectId: string,
  branch?: string,
  perPage: number = 30
): Promise<{
  commits: Commit[];
  error?: string;
}> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        commits: [],
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. GitHub 토큰 확인
    const providerToken = session.provider_token;
    const provider = session.user?.app_metadata?.provider;

    if (!providerToken) {
      if (provider === "email") {
        return {
          commits: [],
          error: "GitHub token not found. Please log out and sign in with GitHub (not email).",
        };
      }

      if (provider === "github") {
        const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
        if (refreshedSession?.provider_token) {
          return {
            commits: [],
            error: "GitHub token refreshed. Please refresh the page.",
          };
        }
      }

      return {
        commits: [],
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
        commits: [],
        error: "Project not found",
      };
    }

    // 4. 브랜치 결정 (파라미터 > 프로젝트 기본 브랜치 > main)
    const targetBranch = branch || project.default_branch || "main";

    // 5. GitHub API 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    // 6. 커밋 히스토리 가져오기
    const { data: commits } = await octokit.repos.listCommits({
      owner: project.repo_owner,
      repo: project.repo_name,
      sha: targetBranch, // 특정 브랜치의 커밋만 가져오기
      per_page: perPage,
    });

    // 7. 커밋 데이터 변환
    const formattedCommits: Commit[] = commits.map((commit) => ({
      sha: commit.sha,
      message: commit.commit.message.split("\n")[0], // 첫 줄만 (요약)
      author: commit.commit.author?.name || commit.author?.login || "Unknown",
      authorAvatar: commit.author?.avatar_url,
      date: commit.commit.author?.date || new Date().toISOString(),
      url: commit.html_url,
      branch: targetBranch,
    }));

    return {
      commits: formattedCommits,
    };
  } catch (error: any) {
    console.error("Error fetching commits:", error);
    return {
      commits: [],
      error: error.message || "Failed to fetch commits",
    };
  }
}

/**
 * 특정 커밋의 상세 정보를 가져옵니다.
 * 
 * @param projectId - 프로젝트 ID
 * @param commitSha - 커밋 SHA
 * @returns 커밋 상세 정보
 */
export async function getCommitDetails(
  projectId: string,
  commitSha: string
): Promise<{
  commit: Commit | null;
  error?: string;
}> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session || !session.provider_token) {
      return {
        commit: null,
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
        commit: null,
        error: "Project not found",
      };
    }

    // 3. GitHub API 초기화
    const octokit = new Octokit({
      auth: session.provider_token,
    });

    // 4. 커밋 상세 정보 가져오기
    const { data: commitData } = await octokit.repos.getCommit({
      owner: project.repo_owner,
      repo: project.repo_name,
      ref: commitSha,
    });

    const commit: Commit = {
      sha: commitData.sha,
      message: commitData.commit.message,
      author: commitData.commit.author?.name || commitData.author?.login || "Unknown",
      authorAvatar: commitData.author?.avatar_url,
      date: commitData.commit.author?.date || new Date().toISOString(),
      url: commitData.html_url,
    };

    return {
      commit,
    };
  } catch (error: any) {
    console.error("Error fetching commit details:", error);
    return {
      commit: null,
      error: error.message || "Failed to fetch commit details",
    };
  }
}

