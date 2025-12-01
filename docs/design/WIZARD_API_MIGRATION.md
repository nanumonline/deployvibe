# Wizard API 마이그레이션 가이드

현재 `Wizard.tsx`는 클라이언트에서 직접 `createProjectFromAnalysis`를 호출하고 있습니다.
Next.js API Route로 전환하는 방법을 안내합니다.

## 1. 환경 변수 설정

`.env.local` 파일에 API 서버 URL을 추가하세요:

```env
VITE_API_URL=http://localhost:3000/api
```

## 2. Wizard.tsx 수정

`handleDeploy` 함수를 API 호출로 변경:

```typescript
const handleDeploy = async () => {
  if (!analysisResult || !repoUrl) return;

  setIsDeploying(true);
  
  try {
    // GitHub 세션에서 토큰 가져오기
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.provider_token) {
      notify('error', 'GitHub Token Missing', 'Please log in with GitHub');
      setIsDeploying(false);
      return;
    }

    // API 호출
    const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
    const res = await fetch(`${API_BASE_URL}/project/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`, // Supabase 세션 토큰
      },
      body: JSON.stringify({
        repo: {
          owner: analysisResult.repo.owner || repoUrl.match(/github\.com\/([^\/]+)/)?.[1],
          name: analysisResult.repo.name || repoUrl.match(/github\.com\/[^\/]+\/([^\/]+)/)?.[1],
          url: repoUrl,
          default_branch: analysisResult.repo.default_branch || "main",
        },
        framework: analysisResult.analysis.framework,
        integrationId: selectedIntegrationId || undefined,
        deployTarget: selectedProvider,
        githubToken: session.provider_token, // GitHub 토큰 (필요시)
      }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "API Error");
    }

    const data = await res.json();
    
    if (data.success) {
      notify('success', 'Project Created', 'Deployment pipeline has been set up!');
      navigate(`/dashboard/project/${data.projectId}`);
    } else {
      throw new Error(data.error || "Failed to create project");
    }
  } catch (error: any) {
    console.error("Deploy error:", error);
    notify('error', 'Deployment Failed', error.message || 'An error occurred');
  } finally {
    setIsDeploying(false);
  }
};
```

## 3. API 서버 실행

```bash
cd api
npm install
npm run dev
```

API 서버가 `http://localhost:3000`에서 실행됩니다.

## 주의사항

- 현재 API Route는 기본 구조만 제공됩니다. 완전한 구현을 위해서는:
  - DeployStrategy 로직 이동
  - 워크플로우 템플릿 로직 이동
  - Integration 토큰 복호화 로직 구현
  - GitHub Secret 암호화 로직 구현

- CORS 설정: `api/next.config.js`에서 프론트엔드 도메인을 설정하세요.

