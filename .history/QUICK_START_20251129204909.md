# 빠른 시작 가이드

DeployVibe 프로젝트를 실행하는 가장 간단한 방법입니다.

## 🚀 빠른 시작 (3단계)

### 1단계: 의존성 설치

```bash
npm run install:all
```

이 명령어는 프론트엔드와 API 서버의 모든 의존성을 설치합니다.

### 2단계: 환경 변수 설정

**프론트엔드** (루트 디렉토리 `.env.local`):
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**API 서버** (`api/.env.local`):
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_APP_URL=http://localhost:9090
```

### 3단계: 실행

```bash
npm run dev:all
```

이제 두 서버가 동시에 실행됩니다:
- 🌐 프론트엔드: http://localhost:9090
- 🔌 API 서버: http://localhost:3000

## 📋 실행 옵션

### 옵션 1: 둘 다 실행 (권장)
```bash
npm run dev:all
```
프론트엔드와 API 서버를 동시에 실행합니다.

### 옵션 2: 프론트엔드만 실행
```bash
npm run dev:frontend
# 또는
npm run dev
```
API 서버가 없어도 작동합니다 (클라이언트 사이드 fallback).

### 옵션 3: API 서버만 실행
```bash
npm run dev:api
```
개발 중 API 서버만 테스트할 때 사용합니다.

## 💡 팁

- **첫 실행 시**: `npm run install:all`로 모든 의존성을 먼저 설치하세요
- **API 서버 없이 사용**: `npm run dev`만 실행해도 됩니다 (fallback 동작)
- **개발 중**: `npm run dev:all`을 사용하면 두 서버를 한 번에 관리할 수 있습니다

## 🛠️ 문제 해결

### 포트 충돌이 발생하면?

**프론트엔드 포트 변경** (`vite.config.ts`):
```typescript
server: {
  port: 9090, // 원하는 포트로 변경
}
```

**API 서버 포트 변경** (`api/package.json`):
```json
{
  "scripts": {
    "dev": "next dev -p 3001" // 원하는 포트로 변경
  }
}
```

그리고 프론트엔드 `.env.local`의 `VITE_API_URL`도 변경하세요.

