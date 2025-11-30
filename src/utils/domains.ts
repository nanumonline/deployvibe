/**
 * 커스텀 도메인 관리 유틸리티
 * 
 * Vercel, Netlify 등의 Provider에 도메인을 추가/삭제하는 기능을 제공합니다.
 */

import { getDecryptedToken } from "./integrations";

/**
 * 도메인 추가 결과
 */
export interface AddDomainResult {
  success: boolean;
  domain?: string;
  dnsRecords?: Array<{
    type: string;
    name: string;
    value: string;
  }>;
  error?: string;
}

/**
 * 도메인 삭제 결과
 */
export interface RemoveDomainResult {
  success: boolean;
  error?: string;
}

/**
 * Vercel 프로젝트 ID로 직접 도메인 추가
 */
async function addVercelDomainById(
  projectId: string,
  domain: string,
  vercelToken: string
): Promise<AddDomainResult> {
  try {
    // 먼저 이미 추가된 도메인인지 확인
    try {
      const checkDomainResponse = await fetch(
        `https://api.vercel.com/v9/projects/${projectId}/domains/${domain}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${vercelToken}`,
          },
        }
      );

      if (checkDomainResponse.ok) {
        // 도메인이 이미 존재함
        const existingDomain = await checkDomainResponse.json();
        return {
          success: false,
          error: `Domain "${domain}" is already added to this project.`,
        };
      }
    } catch (checkError) {
      // 도메인이 없는 경우 정상, 계속 진행
    }

    // 도메인 추가
    const addDomainResponse = await fetch(
      `https://api.vercel.com/v9/projects/${projectId}/domains`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${vercelToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: domain,
        }),
      }
    );

    if (!addDomainResponse.ok) {
      const errorData = await addDomainResponse.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || errorData.message || "Unknown error";
      
      // 409 Conflict 에러 처리
      if (addDomainResponse.status === 409) {
        return {
          success: false,
          error: `Domain "${domain}" is already in use. It may be added to another project or account. Please remove it from the other location first.`,
        };
      }

      // 400 Bad Request 에러 (잘못된 도메인 형식 등)
      if (addDomainResponse.status === 400) {
        return {
          success: false,
          error: `Invalid domain format or domain configuration: ${errorMessage}`,
        };
      }

      // 403 Forbidden 에러 (권한 문제)
      if (addDomainResponse.status === 403) {
        return {
          success: false,
          error: `Permission denied. Please check your Vercel token permissions.`,
        };
      }

      return {
        success: false,
        error: `Failed to add domain: ${errorMessage}`,
      };
    }

    const domainData = await addDomainResponse.json();

    // DNS 레코드 정보 반환
    const dnsRecords = domainData.verification
      ? [
          {
            type: "CNAME",
            name: domain,
            value: "cname.vercel-dns.com",
          },
        ]
      : [];

    return {
      success: true,
      domain: domainData.name,
      dnsRecords,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add domain to Vercel",
    };
  }
}

/**
 * Vercel에 도메인 추가
 * 
 * @param projectName - Vercel 프로젝트 이름
 * @param domain - 추가할 도메인 (예: "myapp.com")
 * @param vercelToken - Vercel API 토큰
 * @returns 도메인 추가 결과
 */
export async function addVercelDomain(
  projectName: string,
  domain: string,
  vercelToken: string
): Promise<AddDomainResult> {
  try {
    // Vercel API를 통해 프로젝트 정보 가져오기
    const projectResponse = await fetch(
      `https://api.vercel.com/v9/projects/${encodeURIComponent(projectName)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${vercelToken}`,
        },
      }
    );

    if (!projectResponse.ok) {
      const error = await projectResponse.json();
      return {
        success: false,
        error: `Failed to get project: ${error.error?.message || "Project not found"}`,
      };
    }

    const project = await projectResponse.json();

    // 프로젝트 ID로 도메인 추가
    return await addVercelDomainById(project.id, domain, vercelToken);
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add domain to Vercel",
    };
  }
}

/**
 * Vercel에서 도메인 삭제
 * 
 * @param projectName - Vercel 프로젝트 이름
 * @param domain - 삭제할 도메인
 * @param vercelToken - Vercel API 토큰
 * @returns 삭제 결과
 */
export async function removeVercelDomain(
  projectName: string,
  domain: string,
  vercelToken: string
): Promise<RemoveDomainResult> {
  try {
    // Vercel API를 통해 프로젝트 정보 가져오기
    const projectResponse = await fetch(
      `https://api.vercel.com/v9/projects/${projectName}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${vercelToken}`,
        },
      }
    );

    if (!projectResponse.ok) {
      const error = await projectResponse.json();
      return {
        success: false,
        error: `Failed to get project: ${error.error?.message || "Unknown error"}`,
      };
    }

    const project = await projectResponse.json();

    // 도메인 삭제
    const removeDomainResponse = await fetch(
      `https://api.vercel.com/v9/projects/${project.id}/domains/${domain}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${vercelToken}`,
        },
      }
    );

    if (!removeDomainResponse.ok) {
      const error = await removeDomainResponse.json();
      return {
        success: false,
        error: `Failed to remove domain: ${error.error?.message || "Unknown error"}`,
      };
    }

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to remove domain from Vercel",
    };
  }
}

/**
 * Netlify에 도메인 추가
 * 
 * @param siteId - Netlify Site ID
 * @param domain - 추가할 도메인
 * @param netlifyToken - Netlify API 토큰
 * @returns 도메인 추가 결과
 */
export async function addNetlifyDomain(
  siteId: string,
  domain: string,
  netlifyToken: string
): Promise<AddDomainResult> {
  try {
    const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/domains`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${netlifyToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        domain,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: `Failed to add domain: ${error.message || "Unknown error"}`,
      };
    }

    const domainData = await response.json();

    return {
      success: true,
      domain: domainData.domain,
      dnsRecords: [
        {
          type: "CNAME",
          name: domain,
          value: `${siteId}.netlify.app`,
        },
      ],
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add domain to Netlify",
    };
  }
}

/**
 * Netlify에서 도메인 삭제
 * 
 * @param siteId - Netlify Site ID
 * @param domain - 삭제할 도메인
 * @param netlifyToken - Netlify API 토큰
 * @returns 삭제 결과
 */
export async function removeNetlifyDomain(
  siteId: string,
  domain: string,
  netlifyToken: string
): Promise<RemoveDomainResult> {
  try {
    const response = await fetch(
      `https://api.netlify.com/api/v1/sites/${siteId}/domains/${domain}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${netlifyToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: `Failed to remove domain: ${error.message || "Unknown error"}`,
      };
    }

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to remove domain from Netlify",
    };
  }
}

/**
 * Integration ID를 사용하여 도메인 추가 (편의 함수)
 * 
 * @param project - 프로젝트 정보
 * @param domain - 추가할 도메인
 * @param integrationId - Integration ID
 * @returns 도메인 추가 결과
 */
/**
 * Vercel 프로젝트 이름을 찾는 헬퍼 함수
 * Vercel API에서 프로젝트 목록을 가져와서 리포지토리 이름과 매칭
 */
async function findVercelProjectName(
  repoName: string,
  repoUrl: string,
  vercelToken: string
): Promise<{ projectId: string | null; projectName: string | null; error?: string }> {
  try {
    // Vercel API에서 프로젝트 목록 가져오기
    const projectsResponse = await fetch("https://api.vercel.com/v9/projects", {
      headers: {
        Authorization: `Bearer ${vercelToken}`,
      },
    });

    if (!projectsResponse.ok) {
      const error = await projectsResponse.json();
      return {
        projectId: null,
        projectName: null,
        error: `Failed to fetch Vercel projects: ${error.error?.message || "Unknown error"}`,
      };
    }

    const projectsData = await projectsResponse.json();
    const projects = projectsData.projects || [];

    // 리포지토리 URL에서 owner와 name 추출
    const repoMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?\/?$/);
    if (!repoMatch) {
      return {
        projectId: null,
        projectName: null,
        error: "Invalid repository URL format",
      };
    }

    const [, repoOwner, repoNameFromUrl] = repoMatch;

    // 프로젝트 목록에서 매칭되는 프로젝트 찾기
    // Vercel 프로젝트의 link.source는 보통 다음과 같은 형식:
    // { type: 'github', repo: 'owner/repo' }
    const matchedProject = projects.find((p: any) => {
      // link.source에서 리포지토리 매칭
      if (p.link?.source) {
        if (typeof p.link.source === "string") {
          // 예: "github/repo-owner/repo-name"
          const sourceMatch = p.link.source.match(/github\/([^\/]+)\/([^\/]+)/);
          if (sourceMatch) {
            const [, sourceOwner, sourceRepo] = sourceMatch;
            return (
              sourceOwner.toLowerCase() === repoOwner.toLowerCase() &&
              (sourceRepo.toLowerCase() === repoName.toLowerCase() ||
                sourceRepo.toLowerCase() === repoNameFromUrl.toLowerCase())
            );
          }
        } else if (p.link.source.type === "github") {
          // link.source.repo 형식: "owner/repo"
          const repoParts = p.link.source.repo?.split("/");
          if (repoParts?.length === 2) {
            const [sourceOwner, sourceRepo] = repoParts;
            return (
              sourceOwner.toLowerCase() === repoOwner.toLowerCase() &&
              (sourceRepo.toLowerCase() === repoName.toLowerCase() ||
                sourceRepo.toLowerCase() === repoNameFromUrl.toLowerCase())
            );
          }
        }
      }
      // 프로젝트 이름으로도 매칭 시도 (fallback)
      const normalizedProjectName = p.name?.toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const normalizedRepoName = repoName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
      return normalizedProjectName === normalizedRepoName;
    });

    if (matchedProject) {
      return {
        projectId: matchedProject.id,
        projectName: matchedProject.name,
      };
    }

    // 매칭되지 않으면 repo_name 기반으로 추정
    const estimatedName = repoName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    return {
      projectId: null,
      projectName: estimatedName,
      error: `Could not find exact Vercel project. Trying with name: ${estimatedName}`,
    };
  } catch (error: any) {
    return {
      projectId: null,
      projectName: null,
      error: error.message || "Failed to find Vercel project",
    };
  }
}

export async function addDomainToProject(
  project: {
    id: string;
    name: string;
    repo_name?: string;
    repo_url?: string;
    deploy_target: string;
    deployment_url?: string;
    [key: string]: any; // 다른 필드도 허용
  },
  domain: string,
  integrationId: string
): Promise<AddDomainResult> {
  try {
    // Integration에서 토큰 가져오기
    const tokenResult = await getDecryptedToken(integrationId);
    if (tokenResult.error || !tokenResult.token) {
      return {
        success: false,
        error: tokenResult.error || "Failed to retrieve integration token",
      };
    }

    const provider = project.deploy_target?.toLowerCase() || "vercel";

    if (provider === "vercel") {
      // Vercel 프로젝트 이름 찾기
      const repoName = project.repo_name || project.name;
      const repoUrl = project.repo_url || "";
      
      if (!repoName || !repoUrl) {
        return {
          success: false,
          error: "Repository information is missing. Please ensure the project has repository details.",
        };
      }

      const projectMatch = await findVercelProjectName(repoName, repoUrl, tokenResult.token);
      
      if (!projectMatch.projectName) {
        return {
          success: false,
          error: projectMatch.error || "Failed to find Vercel project. Please ensure the project is deployed on Vercel.",
        };
      }

      // 프로젝트 ID가 있으면 사용하고, 없으면 프로젝트 이름 사용
      if (projectMatch.projectId) {
        // 프로젝트 ID로 직접 도메인 추가
        return await addVercelDomainById(projectMatch.projectId, domain, tokenResult.token);
      } else {
        // 프로젝트 이름으로 시도
        return await addVercelDomain(projectMatch.projectName, domain, tokenResult.token);
      }
    } else if (provider === "netlify") {
      // Netlify Site ID는 별도로 저장되어야 함 (현재는 추정 불가)
      return {
        success: false,
        error: "Netlify Site ID is required. Please configure it in project settings.",
      };
    } else {
      return {
        success: false,
        error: `Domain management not yet supported for provider: ${provider}`,
      };
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add domain",
    };
  }
}

