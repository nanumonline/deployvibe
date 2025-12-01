# 프로젝트 구조

## 현재 구조: 모노레포 (Monorepo)

DeployVibe는 **프론트엔드와 API 서버가 별도로 분리된 모노레포 구조**입니다.

```
vibe-deploy-console/
├── src/                    # 🎨 프론트엔드 (Vite + React)
│   ├── pages/
│   ├── components/
│   ├── utils/
│   └── lib/
│
├── api/                    # 🚀 API 서버 (Next.js)
│   ├── app/
│   │   └── api/
│   │       └── project/
│   │           └── create/
│   │               └── route.ts
│   ├── lib/                # 공유 라이브러리 (서버 사이드)
│   ├── utils/
│   └── package.json        # 별도 의존성 관리
│
├── package.json            # 프론트엔드 의존성
├── vite.config.ts          # Vite 설정
└── supabase_migrations.sql # DB 스키마
```

## 실행 방법

> 기본 개발 플로우는 **"프론트엔드만" 실행(서버 없이)** 입니다. 
> API 서버는 Integration/AI 분석 등 고급 기능이 필요할 때만 선택적으로 실행하면 됩니다.

### 방법 1: 프론트엔드만 실행 (기본)

**모든 의존성 설치 (최초 1회만)**
```bash
npm run install:all
# 프론트엔드 + API 서버 의존성 모두 설치
```

**프론트엔드 + API 서버 동시 실행**
```bash
npm run dev:all
# → 프론트엔드: http://localhost:9090
# → API 서버: http://localhost:3000
```

### 방법 2: 별도 터미널로 실행

**터미널 1: 프론트엔드**
```bash
npm run dev:frontend
# 또는
npm run dev
# → http://localhost:9090
```

**터미널 2: API 서버**
```bash
npm run dev:api
# 또는
cd api && npm run dev
# → http://localhost:3000
```

### 방법 3: 프론트엔드만 실행 (Fallback 모드)

API 서버 없이도 작동합니다:
```bash
npm run dev
# → http://localhost:9090
# Wizard가 API 서버 연결 실패 시 자동으로 클라이언트 사이드로 전환
```

### 프로덕션 빌드

**프론트엔드 빌드**
```bash
npm run build
# → dist/ 디렉토리에 빌드 결과
```

**API 서버 빌드**
```bash
cd api
npm run build
# → .next/ 디렉토리에 빌드 결과
```

## 작동 방식

### 1. 프론트엔드 (Vite + React)
- **포트**: 9090 (또는 vite.config.ts에 설정된 포트)
- **역할**: UI 렌더링, 사용자 인터랙션 처리
- **기술 스택**: React, React Router, Tailwind CSS, shadcn/ui

### 2. API 서버 (Next.js)
- **포트**: 3000
- **역할**: 프로젝트 생성, GitHub API 호출, Integration 토큰 복호화
- **기술 스택**: Next.js API Routes, Octokit, Supabase

### 3. Fallback 메커니즘
Wizard.tsx는 다음 순서로 작동합니다:

1. **API 서버 시도** (선택)
   - `VITE_USE_API_SERVER=true` 이고 `VITE_API_URL`이 설정된 경우에만 호출 시도
   - 예: `http://localhost:3000/api/project/create`
   
2. **연결 실패 시 클라이언트 사이드로 자동 Fallback**
   - `createProjectFromAnalysis()` 함수 사용
   - 브라우저에서 직접 GitHub API 호출

3. **VITE_USE_API_SERVER=false 인 경우**
   - 처음부터 API 서버를 건너뛰고 클라이언트 모드로만 동작

## 환경 변수

### 프론트엔드 (루트 디렉토리)
```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_APP_URL=http://localhost:9090
VITE_USE_API_SERVER=false                    # 기본값: 서버 없이 사용
# VITE_API_URL=http://localhost:3000/api     # API 서버를 쓸 때만 설정
```

### API 서버 (`api/.env.local`)
```env
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
VITE_APP_URL=http://localhost:9090     # CORS용 프론트엔드 URL
PORT=3000
```

## 왜 분리했나요?

1. **보안**: Integration 토큰 복호화를 서버 사이드에서 처리
2. **확장성**: API 서버를 독립적으로 스케일링 가능
3. **유연성**: API 서버 없이도 클라이언트 사이드로 동작 가능 (fallback)
4. **배포 분리**: 프론트엔드와 API 서버를 별도로 배포 가능

## 현재 상태

✅ **완전 분리됨**: 프론트엔드와 API 서버는 별도 프로세스로 실행  
✅ **Fallback 지원**: API 서버가 없어도 클라이언트 사이드로 동작  
✅ **모노레포 구조**: 하나의 저장소에서 두 프로젝트 관리

