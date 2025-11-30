/**
 * CI/CD 템플릿 엔진
 * 
 * 프레임워크별로 최적화된 GitHub Actions 워크플로우 템플릿을 관리합니다.
 * 각 템플릿은 해당 프레임워크의 빌드 및 배포 특성에 맞춰 최적화되어 있습니다.
 */

export const WORKFLOW_TEMPLATES: Record<string, string> = {
  "Next.js": `name: DeployVibe - Production

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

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
 * 프레임워크 이름에 해당하는 GitHub Actions 워크플로우 템플릿을 반환합니다.
 * 
 * @param framework - 프레임워크 이름 (예: "Next.js", "Python (FastAPI/Flask)")
 * @returns YAML 형식의 GitHub Actions 워크플로우 템플릿
 * 
 * @example
 * ```typescript
 * const template = getWorkflowTemplate("Next.js");
 * // Next.js용 Vercel 배포 템플릿 반환
 * ```
 */
export function getWorkflowTemplate(framework: string): string {
  // 프레임워크 이름이 정확히 일치하는 경우
  if (WORKFLOW_TEMPLATES[framework]) {
    return WORKFLOW_TEMPLATES[framework];
  }

  // 부분 일치 검색 (예: "Next.js"가 포함된 경우)
  const matchedFramework = Object.keys(WORKFLOW_TEMPLATES).find((key) =>
    framework.toLowerCase().includes(key.toLowerCase()) ||
    key.toLowerCase().includes(framework.toLowerCase())
  );

  if (matchedFramework) {
    return WORKFLOW_TEMPLATES[matchedFramework];
  }

  // 기본값: Next.js 템플릿 반환
  return WORKFLOW_TEMPLATES["Next.js"];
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

