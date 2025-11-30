# DeployVibe API Server

Next.js 기반 API 서버입니다. Vite 프론트엔드에서 호출하는 백엔드 API를 제공합니다.

## 설정

### 1. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 변수들을 설정하세요:

```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Vite 프론트엔드 URL (CORS용)
VITE_APP_URL=http://localhost:5173

# 포트 (선택사항, 기본값: 3000)
PORT=3000
```

### 2. 의존성 설치

```bash
cd api
npm install
```

### 3. 개발 서버 실행

```bash
npm run dev
```

API 서버가 `http://localhost:3000`에서 실행됩니다.

## API 엔드포인트

### POST /api/project/create

프로젝트를 생성하고 GitHub Actions 워크플로우를 설정합니다.

**요청 본문:**
```json
{
  "repo": {
    "owner": "username",
    "name": "repo-name",
    "url": "https://github.com/username/repo-name",
    "default_branch": "main"
  },
  "framework": "Next.js",
  "integrationId": "integration-uuid",
  "deployTarget": "vercel",
  "githubToken": "ghp_..." // GitHub provider token (Authorization 헤더로도 가능)
}
```

**응답:**
```json
{
  "success": true,
  "projectId": "project-uuid"
}
```

## CORS 설정

`next.config.js`에서 CORS 헤더가 설정되어 있습니다. 
프로덕션에서는 `VITE_APP_URL` 환경 변수에 실제 프론트엔드 도메인을 설정하세요.

## 구조

```
api/
├── app/
│   └── api/
│       └── project/
│           └── create/
│               └── route.ts    # 프로젝트 생성 API
├── lib/                        # 공유 라이브러리
├── utils/                      # 유틸리티 함수
└── package.json
```

