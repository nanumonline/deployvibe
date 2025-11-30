/**
 * CI/CD 템플릿 엔진
 * 
 * 프레임워크별, Provider별로 최적화된 GitHub Actions 워크플로우 템플릿을 관리합니다.
 * 각 템플릿은 해당 프레임워크의 빌드 및 배포 특성에 맞춰 최적화되어 있습니다.
 * 
 * 템플릿 키 형식: "{provider}-{Framework}" (표준 형식, 우선 사용)
 * 예: "vercel-Next.js", "netlify-Next.js"
 * 
 * 하위 호환성: "{provider}-{framework}" (소문자, 공백 제거)
 * 예: "vercel-nextjs", "netlify-nextjs", "vercel-vite"
 */

// Provider별 기본 템플릿
export const WORKFLOW_TEMPLATES: Record<string, string> = {
  // ============================================
  // 표준 형식: "provider-Framework" (우선 사용)
  // ============================================
  "vercel-Next.js": `name: DeployVibe - Vercel Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원
    inputs:
      commit_sha:
        description: 'Commit SHA to deploy (optional)'
        required: false
        type: string

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_TOKEN: \${{ secrets.VERCEL_TOKEN }}
      # Vercel CLI needs org/project ID, typically handled via vercel link or envs.
      # For zero-config deploy, just token is often enough for 'vercel deploy' if not linked.
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ inputs.commit_sha || github.ref }}

      - name: Install Vercel CLI
        run: npm install --global vercel@latest

      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=production --token=\${{ secrets.VERCEL_TOKEN }}

      - name: Build Project Artifacts
        run: vercel build --prod --token=\${{ secrets.VERCEL_TOKEN }}

      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --prod --token=\${{ secrets.VERCEL_TOKEN }}
`,

  "netlify-Next.js": `name: DeployVibe - Netlify Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 18

      - run: npm install && npm run build

      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './.next'
          production-branch: main
          github-token: \${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"
        env:
          NETLIFY_AUTH_TOKEN: \${{ secrets.NETLIFY_AUTH_TOKEN }}
          # Netlify Site ID is usually needed for existing sites, 
          # or the action can create a new one if not provided (depending on config).
`,

  // ============================================
  // 하위 호환성: 기존 형식 템플릿 (legacy)
  // ============================================
  "vercel-nextjs": `name: DeployVibe - Vercel Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_ORG_ID: \${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: \${{ secrets.VERCEL_PROJECT_ID }}
      VERCEL_TOKEN: \${{ secrets.VERCEL_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      
      - name: Install Vercel CLI
        run: npm install --global vercel@latest
        
      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=production --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Build Project Artifacts
        run: vercel build --prod --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --prod --token=\${{ secrets.VERCEL_TOKEN }}
`,

  "vercel-vite": `name: DeployVibe - Vercel Vite Build

on:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_TOKEN: \${{ secrets.VERCEL_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci || npm install
      
      - name: Install Vercel CLI
        run: npm install --global vercel@latest
      
      - name: Link Vercel Project (if not already linked)
        run: |
          if [ ! -f ".vercel/project.json" ]; then
            echo "⚠️ Vercel project not linked. Attempting to link..."
            echo "If this fails, please link the project manually via Vercel dashboard first."
            vercel link --yes --token=\${{ secrets.VERCEL_TOKEN }} || echo "⚠️ Project linking failed. Please link manually in Vercel dashboard."
          else
            echo "✅ Vercel project already linked"
          fi
      
      - name: Pull Vercel Environment Information
        run: |
          echo "Pulling Vercel environment information..."
          # VERCEL_TOKEN 환경 변수 확인
          if [ -z "\${{ secrets.VERCEL_TOKEN }}" ]; then
            echo "❌ Error: VERCEL_TOKEN secret is not set in GitHub repository secrets"
            echo "Please set VERCEL_TOKEN in: Repository Settings > Secrets and variables > Actions"
            exit 1
          fi
          export VERCEL_TOKEN="\${{ secrets.VERCEL_TOKEN }}"
          vercel pull --yes --environment=production --token="\${{ secrets.VERCEL_TOKEN }}" || {
            echo "⚠️ Warning: vercel pull failed. Continuing anyway..."
            echo "This might fail if the project is not linked to Vercel yet."
          }
        
      - name: Build Project Artifacts
        run: |
          echo "Building project artifacts..."
          # VERCEL_TOKEN 환경 변수 확인
          if [ -z "\${{ secrets.VERCEL_TOKEN }}" ]; then
            echo "❌ Error: VERCEL_TOKEN secret is not set in GitHub repository secrets"
            echo "Please set VERCEL_TOKEN in: Repository Settings > Secrets and variables > Actions"
            exit 1
          fi
          # 환경 변수로 토큰 전달 (더 안전)
          export VERCEL_TOKEN="\${{ secrets.VERCEL_TOKEN }}"
          vercel build --prod --token="\${{ secrets.VERCEL_TOKEN }}" || {
            echo "❌ Build failed!"
            echo "Common causes:"
            echo "1. VERCEL_TOKEN secret is missing or invalid - check Repository Settings > Secrets"
            echo "2. Project not linked to Vercel - link it in Vercel dashboard first"
            echo "3. Missing build configuration in vercel.json or package.json"
            echo "4. Build dependencies not installed correctly"
            exit 1
          }
        
      - name: Deploy Project Artifacts to Vercel
        run: |
          if [ -z "\${{ secrets.VERCEL_TOKEN }}" ]; then
            echo "❌ Error: VERCEL_TOKEN secret is not set in GitHub repository secrets"
            exit 1
          fi
          vercel deploy --prebuilt --prod --token="\${{ secrets.VERCEL_TOKEN }}"
`,

  "vercel-react": `name: DeployVibe - Vercel React Build

on:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_ORG_ID: \${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: \${{ secrets.VERCEL_PROJECT_ID }}
      VERCEL_TOKEN: \${{ secrets.VERCEL_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      
      - name: Install Vercel CLI
        run: npm install --global vercel@latest
        
      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=production --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Build Project Artifacts
        run: vercel build --prod --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --prod --token=\${{ secrets.VERCEL_TOKEN }}
`,

  // ============================================
  // Netlify 템플릿
  // ============================================
  "netlify-nextjs": `name: DeployVibe - Netlify Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './out'
          production-branch: main
          github-token: \${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"
        env:
          NETLIFY_AUTH_TOKEN: \${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: \${{ secrets.NETLIFY_SITE_ID }}
`,

  "netlify-vite": `name: DeployVibe - Netlify Vite Build

on:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './dist'
          production-branch: main
          github-token: \${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"
        env:
          NETLIFY_AUTH_TOKEN: \${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: \${{ secrets.NETLIFY_SITE_ID }}
`,

  "netlify-react": `name: DeployVibe - Netlify React Build

on:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './build'
          production-branch: main
          github-token: \${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"
        env:
          NETLIFY_AUTH_TOKEN: \${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: \${{ secrets.NETLIFY_SITE_ID }}
`,

  // ============================================
  // 하위 호환성을 위한 레거시 템플릿 (프레임워크만 지정)
  // ============================================
  "Next.js": `name: DeployVibe - Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_ORG_ID: \${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: \${{ secrets.VERCEL_PROJECT_ID }}
      VERCEL_TOKEN: \${{ secrets.VERCEL_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      
      - name: Install Vercel CLI
        run: npm install --global vercel@latest
        
      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=production --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Build Project Artifacts
        run: vercel build --prod --token=\${{ secrets.VERCEL_TOKEN }}
        
      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --prod --token=\${{ secrets.VERCEL_TOKEN }}
`,

    "Python (FastAPI/Flask)": `name: DeployVibe - Python API

on:
  push:
    branches: [main]
  workflow_dispatch: # 수동 실행 지원

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
      # (추가적인 배포 스크립트 로직...)
`,

  // 추가 프레임워크 템플릿 (확장 가능)
  "Vite": `name: DeployVibe - Vite Build

on:
  push:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist
`,

  "React": `name: DeployVibe - React Build

on:
  push:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: build
`,

  "Node.js": `name: DeployVibe - Node.js

on:
  push:
    branches: [main, master]
  workflow_dispatch: # 수동 실행 지원

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build || echo "No build script found"
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist
`,
};

/**
 * 프레임워크와 Provider에 해당하는 GitHub Actions 워크플로우 템플릿을 반환합니다.
 * 
 * @param framework - 프레임워크 이름 (예: "Next.js", "Vite", "React")
 * @param provider - 배포 Provider (예: "vercel", "netlify")
 * @returns YAML 형식의 GitHub Actions 워크플로우 템플릿
 * 
 * @example
 * ```typescript
 * const template = getWorkflowTemplate("Next.js", "vercel");
 * // "vercel-Next.js" 템플릿 반환
 * 
 * const template2 = getWorkflowTemplate("Next.js", "netlify");
 * // "netlify-Next.js" 템플릿 반환
 * ```
 */
export function getWorkflowTemplate(framework: string, provider: string = "vercel"): string {
  // framework 이름 정규화 (대소문자 유지, 점은 유지)
  // provider 이름 정규화 (소문자)
  const normalizedProvider = provider.toLowerCase();
  
  // 우선순위 1: 정확한 "provider-Framework" 형식 매칭 (예: "vercel-Next.js")
  const exactKey = `${normalizedProvider}-${framework}`;
  if (WORKFLOW_TEMPLATES[exactKey]) {
    return WORKFLOW_TEMPLATES[exactKey];
  }

  // 우선순위 2: 프레임워크 이름을 소문자로 변환한 키 (예: "vercel-next.js")
  const lowerFrameworkKey = `${normalizedProvider}-${framework.toLowerCase()}`;
  if (WORKFLOW_TEMPLATES[lowerFrameworkKey]) {
    return WORKFLOW_TEMPLATES[lowerFrameworkKey];
  }

  // 우선순위 3: 프레임워크에서 공백/점 제거한 키 (예: "vercel-nextjs")
  const normalizedFramework = framework
    .toLowerCase()
    .replace(/[.\s]/g, "");
  const normalizedKey = `${normalizedProvider}-${normalizedFramework}`;
  if (WORKFLOW_TEMPLATES[normalizedKey]) {
    return WORKFLOW_TEMPLATES[normalizedKey];
  }

  // 우선순위 4: Provider별 기본 템플릿 찾기
  const providerTemplates = Object.keys(WORKFLOW_TEMPLATES).filter((key) =>
    key.startsWith(`${normalizedProvider}-`)
  );

  if (providerTemplates.length > 0) {
    // 프레임워크 부분 일치 검색
    const matched = providerTemplates.find((key) => {
      const keyFramework = key.replace(`${normalizedProvider}-`, "").toLowerCase();
      return (
        normalizedFramework.includes(keyFramework) ||
        keyFramework.includes(normalizedFramework) ||
        framework.toLowerCase().includes(keyFramework) ||
        keyFramework.includes(framework.toLowerCase())
      );
    });

    if (matched) {
      return WORKFLOW_TEMPLATES[matched];
    }

    // Provider의 첫 번째 템플릿 사용
    return WORKFLOW_TEMPLATES[providerTemplates[0]];
  }

  // 우선순위 5: 레거시 - 프레임워크만으로 검색 (하위 호환성)
  if (WORKFLOW_TEMPLATES[framework]) {
    return WORKFLOW_TEMPLATES[framework];
  }

  // 우선순위 6: 부분 일치 검색
  const matchedFramework = Object.keys(WORKFLOW_TEMPLATES).find((key) =>
    framework.toLowerCase().includes(key.toLowerCase()) ||
    key.toLowerCase().includes(framework.toLowerCase())
  );

  if (matchedFramework) {
    return WORKFLOW_TEMPLATES[matchedFramework];
  }

  // 기본값: Vercel Next.js 템플릿 반환
  return WORKFLOW_TEMPLATES["vercel-Next.js"] || WORKFLOW_TEMPLATES["vercel-nextjs"] || WORKFLOW_TEMPLATES["Next.js"];
}

/**
 * 지원되는 모든 프레임워크 목록을 반환합니다.
 * 
 * @returns 지원되는 프레임워크 이름 배열
 */
export function getSupportedFrameworks(): string[] {
  return Object.keys(WORKFLOW_TEMPLATES);
}

/**
 * 프레임워크가 지원되는지 확인합니다.
 * 
 * @param framework - 확인할 프레임워크 이름
 * @returns 지원 여부
 */
export function isFrameworkSupported(framework: string): boolean {
  return Object.keys(WORKFLOW_TEMPLATES).some((key) =>
    framework.toLowerCase().includes(key.toLowerCase()) ||
    key.toLowerCase().includes(framework.toLowerCase())
  );
}

