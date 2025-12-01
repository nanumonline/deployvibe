# DeployVibe (vibe-deploy-console)

GitHub 저장소에서 **배포 에러를 자동으로 분석하고, 수정 가이드와 재배포 플로우를 제공하는** 콘솔형 웹 애플리케이션입니다.

- **프론트엔드**: Vite + React + TypeScript + Tailwind + shadcn-ui
- **API 서버**: Next.js (에러 분석, GitHub 연동, Gemini 기반 AI 분석 등)
- **주요 기능**:
  - GitHub 리포지토리/브랜치 선택 및 배포 모니터링
  - 배포 실패 로그 수집 및 패턴 분석
  - AI 기반 에러 분석 & 수정 제안 (Gemini)
  - 원클릭 재배포(Quick Fix) 워크플로우

---

## 1. 프로젝트 구조

- `src/` — Vite + React 프론트엔드
- `api/` — Next.js 기반 API 서버
- `docs/` — 프로젝트 문서 모음 (가이드, 트러블슈팅, 통합 설정 등)

자세한 구조는 `docs/getting-started/PROJECT_STRUCTURE.md`를 참고하세요.

---

## 2. 로컬 개발 환경 설정

### 2-1. 필수 요건

- Node.js (LTS 권장)
- npm (또는 pnpm/bun 등 패키지 매니저)

### 2-2. 설치

```bash
# 루트에서
npm install

# API 서버 의존성 (일반적으로 루트에서 이미 설치되지만, 필요 시)
cd api
npm install
```

### 2-3. 환경 변수 설정

루트에 `.env.local` (프론트엔드용) 파일을 생성합니다. **기본값은 "API 서버 없이" 동작하는 모드**입니다:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_APP_URL=http://localhost:9090
VITE_USE_API_SERVER=false            # 기본값: 서버 없이 클라이언트 모드
# VITE_API_URL=http://localhost:3000/api  # API 서버를 사용할 때만 설정
```

API 서버를 함께 사용할 경우에만 `api/.env.local`을 생성합니다:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
VITE_APP_URL=http://localhost:9090
PORT=3000
```

환경 변수 및 설정에 대한 자세한 내용은 `docs/env/` 하위 문서를 참고하세요.

---

## 3. 개발 서버 실행

### 프론트엔드만 실행 (기본)

```bash
npm run dev
# 기본: http://localhost:9090 (API 서버 없이도 동작)
```

### 프론트엔드 + API 서버 동시 실행 (고급 기능용)

```bash
npm run dev:all
# 프론트엔드: http://localhost:9090
# API 서버:   http://localhost:3000
```

AI 에러 분석, Integration 기반 고급 기능 등을 사용하려면 **API 서버가 실행 중**이어야 합니다.

---

## 4. 배포 가이드

배포와 관련된 전체 가이드는 `docs/deployment/`와 `docs/troubleshooting/`를 참고하세요.

특히 Hostinger 의 `nanum.online` 도메인으로 배포할 때는 다음 문서를 우선 참고하면 됩니다.

- `docs/deployment/HOSTINGER_DEPLOYMENT_GUIDE.md`

이 문서에는:
- 정적 프론트엔드만 배포하는 방법
- 프론트엔드 + API 서버를 함께 배포하는 방법
- `.htaccess` 설정 (SPA 라우팅, HTTPS, www 제거 등)
- VPS + PM2 + Nginx + SSL (Let’s Encrypt) 구성 예시
가 정리되어 있습니다.

---

## 5. 주요 연동 설정

GitHub, Vercel, Supabase, Gemini 등의 연동은 모두 `docs/integrations/` 하위 문서에 정리되어 있습니다.

- GitHub 관련: `GITHUB_*.md`
- Vercel 관련: `VERCEL_*.md`
- Supabase: `SUPABASE_SETUP.md`
- Gemini (AI 분석): `GEMINI_API_SETUP.md`

---

## 6. 트러블슈팅

배포 실패, 404, 토큰 이슈, CSP 경고 등 문제 상황에 대한 정리는 `docs/troubleshooting/`에 있습니다.

예를 들어:
- 404 / 미리보기 실패: `API_404_*`, `NEXT_STEPS_404.md`
- CSP 관련 경고: `CSP_*`
- GitHub / Vercel 토큰 문제: `GITHUB_TOKEN_TROUBLESHOOTING.md`, `VERCEL_TOKEN_ERROR_FIX.md`
- AI 에러 분석 실패: `AI_ERROR_ANALYSIS_TROUBLESHOOTING.md`

---

## 7. 문서 인덱스

모든 문서를 한 번에 보고 싶다면 `docs/README.md`를 참고하세요.

이 리포지토리는 현재 **DeployVibe 전용**으로 정리되어 있으며, 과거에 섞여 있던 mido 관련 PRD 문서 및 `READ.md` 등은 제거되었습니다.
