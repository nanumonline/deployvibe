/**
 * DeployStrategy 추상화
 * 
 * 각 배포 Provider(Vercel, Netlify 등)별로 다른 배포 전략을 추상화합니다.
 * Strategy 패턴을 사용하여 Provider별 특화된 로직을 캡슐화합니다.
 */

import { getWorkflowTemplate } from "./templates";

/**
 * 배포 전략 인터페이스
 */
export interface DeployStrategy {
  /**
   * Provider 이름
   */
  readonly provider: string;

  /**
   * 필요한 GitHub Secrets 목록
   */
  getRequiredSecrets(): string[];

  /**
   * 워크플로우 템플릿 가져오기
   */
  getWorkflowTemplate(framework: string): string;

  /**
   * 배포 URL 추정 (배포 성공 후)
   */
  estimateDeploymentUrl(repoName: string, projectName?: string): string;

  /**
   * Secret 이름 매핑 (환경 변수 이름 → GitHub Secret 이름)
   */
  getSecretMapping(): Record<string, string>;
}

/**
 * Vercel 배포 전략
 */
export class VercelDeployStrategy implements DeployStrategy {
  readonly provider = "vercel";

  getRequiredSecrets(): string[] {
    return ["VERCEL_TOKEN", "VERCEL_ORG_ID", "VERCEL_PROJECT_ID"];
  }

  getWorkflowTemplate(framework: string): string {
    return getWorkflowTemplate(framework, "vercel");
  }

  estimateDeploymentUrl(repoName: string, projectName?: string): string {
    // Vercel 기본 URL 형식: https://{repo-name}.vercel.app
    const normalizedName = (projectName || repoName)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    return `https://${normalizedName}.vercel.app`;
  }

  getSecretMapping(): Record<string, string> {
    return {
      VERCEL_TOKEN: "VERCEL_TOKEN",
      VERCEL_ORG_ID: "VERCEL_ORG_ID",
      VERCEL_PROJECT_ID: "VERCEL_PROJECT_ID",
    };
  }
}

/**
 * Netlify 배포 전략
 */
export class NetlifyDeployStrategy implements DeployStrategy {
  readonly provider = "netlify";

  getRequiredSecrets(): string[] {
    return ["NETLIFY_AUTH_TOKEN", "NETLIFY_SITE_ID"];
  }

  getWorkflowTemplate(framework: string): string {
    return getWorkflowTemplate(framework, "netlify");
  }

  estimateDeploymentUrl(repoName: string, projectName?: string): string {
    // Netlify 기본 URL 형식: https://{random-id}.netlify.app
    // 실제로는 Netlify API를 통해 가져와야 하지만, 추정은 어렵습니다.
    // 사용자가 Netlify 대시보드에서 확인해야 합니다.
    const normalizedName = (projectName || repoName)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    // Netlify는 랜덤 ID를 사용하므로 추정이 어렵습니다.
    // 임시로 repo-name 기반으로 추정 (실제로는 API로 가져와야 함)
    return `https://${normalizedName}.netlify.app`;
  }

  getSecretMapping(): Record<string, string> {
    return {
      NETLIFY_AUTH_TOKEN: "NETLIFY_AUTH_TOKEN",
      NETLIFY_SITE_ID: "NETLIFY_SITE_ID",
    };
  }
}

/**
 * Cloudflare 배포 전략 (향후 확장용)
 */
export class CloudflareDeployStrategy implements DeployStrategy {
  readonly provider = "cloudflare";

  getRequiredSecrets(): string[] {
    return ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"];
  }

  getWorkflowTemplate(framework: string): string {
    // Cloudflare 템플릿은 아직 구현되지 않음
    // 기본적으로 Vercel 템플릿 사용
    return getWorkflowTemplate(framework, "vercel");
  }

  estimateDeploymentUrl(repoName: string, projectName?: string): string {
    // Cloudflare Pages URL 형식
    const normalizedName = (projectName || repoName)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    return `https://${normalizedName}.pages.dev`;
  }

  getSecretMapping(): Record<string, string> {
    return {
      CLOUDFLARE_API_TOKEN: "CLOUDFLARE_API_TOKEN",
      CLOUDFLARE_ACCOUNT_ID: "CLOUDFLARE_ACCOUNT_ID",
    };
  }
}

/**
 * DeployStrategy 팩토리
 * Provider 이름에 따라 적절한 전략 인스턴스를 반환합니다.
 */
export class DeployStrategyFactory {
  /**
   * Provider → 전략 인스턴스 매핑
   *
   * TS의 Map 생성자 오버로드 추론 문제를 피하기 위해
   * 튜플 배열을 명시적으로 [string, DeployStrategy][] 로 캐스팅합니다.
   */
  private static strategies: Map<string, DeployStrategy> = new Map<string, DeployStrategy>(
    [
      ["vercel", new VercelDeployStrategy()],
      ["netlify", new NetlifyDeployStrategy()],
      ["cloudflare", new CloudflareDeployStrategy()],
    ] as [string, DeployStrategy][]
  );

  /**
   * Provider 이름으로 전략 가져오기
   * 
   * @param provider - Provider 이름 (예: "vercel", "netlify")
   * @returns DeployStrategy 인스턴스
   */
  static getStrategy(provider: string): DeployStrategy {
    const normalizedProvider = provider.toLowerCase();
    const strategy = this.strategies.get(normalizedProvider);

    if (!strategy) {
      console.warn(
        `Unknown provider: ${provider}. Falling back to Vercel strategy.`
      );
      return this.strategies.get("vercel")!;
    }

    return strategy;
  }

  /**
   * 지원되는 모든 Provider 목록
   */
  static getSupportedProviders(): string[] {
    return Array.from(this.strategies.keys());
  }

  /**
   * Provider가 지원되는지 확인
   */
  static isProviderSupported(provider: string): boolean {
    return this.strategies.has(provider.toLowerCase());
  }
}

