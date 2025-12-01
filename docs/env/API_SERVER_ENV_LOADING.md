# API 서버 환경 변수 로드 설정

## ✅ 완료된 작업

API 서버가 루트 디렉토리의 `.env.local` 파일을 자동으로 읽도록 설정했습니다.

### 변경 사항

1. **`api/next.config.js` 수정**
   - `dotenv` 패키지를 사용하여 루트 디렉토리의 `.env.local` 파일을 명시적으로 로드
   - Next.js가 시작될 때 자동으로 환경 변수를 읽음

2. **`dotenv` 패키지 설치**
   - `api/package.json`에 `dotenv` 패키지 추가

## 🔧 작동 방식

`api/next.config.js`에서 Next.js 시작 시 루트 디렉토리의 `.env.local` 파일을 로드합니다:

```javascript
const rootEnvPath = path.join(__dirname, '..', '.env.local');
require('dotenv').config({ path: rootEnvPath, override: false });
```

이렇게 하면:
- 루트 `.env.local`의 모든 환경 변수가 API 서버에서 사용 가능
- `SUPABASE_URL`, `SUPABASE_ANON_KEY` (API 서버용)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (fallback)
- `VITE_APP_URL`, `GEMINI_API_KEY` 등

## 📋 환경 변수 우선순위

1. **`api/.env.local`** (존재하는 경우)
2. **루트 `.env.local`** (자동 로드됨)
3. 시스템 환경 변수

## 🚀 다음 단계

**API 서버를 재시작**하세요:

```bash
# 현재 서버 중지 (Ctrl + C)
# 재시작
npm run dev:all
# 또는
cd api && npm run dev
```

서버 시작 시 콘솔에서 환경 변수가 로드되었는지 확인할 수 있습니다.

## 🔍 문제 해결

### 문제: 여전히 "Missing Supabase environment variables" 에러

**해결**:
1. API 서버를 완전히 재시작 (Ctrl + C 후 다시 시작)
2. 루트 `.env.local` 파일에 다음이 있는지 확인:
   - `SUPABASE_URL=...`
   - `SUPABASE_ANON_KEY=...`
   - 또는 `VITE_SUPABASE_URL=...` (fallback)

### 문제: dotenv 패키지 오류

**해결**:
```bash
cd api
npm install --save-dev dotenv
```

## 📝 참고

- Next.js는 기본적으로 자신의 디렉토리(`api/`)에서만 `.env` 파일을 찾습니다
- `next.config.js`에서 `dotenv`를 사용하여 상위 디렉토리의 `.env.local`을 명시적으로 로드
- `override: false` 옵션으로 기존 환경 변수를 덮어쓰지 않음


