# API 서버 환경 변수 설정 가이드

## ❌ 현재 문제

API 서버에서 다음 에러가 발생했습니다:
```
Missing Supabase environment variables. Please set SUPABASE_URL and SUPABASE_ANON_KEY.
```

이는 `api/.env.local` 파일이 없거나 환경 변수가 설정되지 않았기 때문입니다.

## ✅ 해결 방법

### 1단계: `.env.local` 파일 생성

`api/` 디렉토리에 `.env.local` 파일을 생성하세요:

```bash
cd api
touch .env.local
```

### 2단계: 환경 변수 설정

`api/.env.local` 파일에 다음 내용을 추가하세요:

```env
# Supabase 설정
# 프론트엔드 .env.local의 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY 값을 복사하되,
# VITE_ prefix를 제거하세요.
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# 프론트엔드 URL (CORS용)
VITE_APP_URL=http://localhost:9090

# Gemini API 키 (AI 에러 분석 기능 사용 시 필요)
# https://makersuite.google.com/app/apikey 에서 발급
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3단계: 프론트엔드 환경 변수에서 값 복사

프론트엔드의 `.env.local` 파일(루트 디렉토리)에서 다음 값을 찾아 복사하세요:

**프론트엔드 `.env.local`:**
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

**→ API 서버 `api/.env.local`에 다음과 같이 복사 (VITE_ prefix 제거):**
```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
```

### 4단계: Gemini API 키 발급 (AI 에러 분석 사용 시)

AI 에러 분석 기능을 사용하려면 Gemini API 키가 필요합니다:

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. "Create API Key" 클릭
3. 생성된 키를 복사
4. `api/.env.local`에 추가:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

> **참고**: AI 에러 분석 기능을 사용하지 않는다면 `GEMINI_API_KEY`는 선택사항입니다.

### 5단계: API 서버 재시작

환경 변수를 변경했으므로 API 서버를 재시작하세요:

```bash
# API 서버 중지 (Ctrl + C)
# 그 다음 다시 시작
npm run dev:all
```

또는 API 서버만:

```bash
cd api
npm run dev
```

## 📋 완성된 `api/.env.local` 예시

```env
# Supabase (프론트엔드와 동일한 값, VITE_ prefix 없음)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 프론트엔드 URL (CORS용)
VITE_APP_URL=http://localhost:9090

# Gemini API 키 (선택사항)
GEMINI_API_KEY=AIzaSy...
```

## 🔍 환경 변수 확인

환경 변수가 제대로 설정되었는지 확인하려면:

1. API 서버가 실행 중인지 확인
2. 브라우저 콘솔에서 에러가 사라졌는지 확인
3. "Get AI Fix Suggestions" 버튼을 다시 클릭해보세요

## 🆘 문제 해결

### 여전히 같은 에러가 발생하면:

1. **파일 위치 확인**: `api/.env.local` 파일이 `api/` 디렉토리에 있는지 확인
2. **값 확인**: `SUPABASE_URL`과 `SUPABASE_ANON_KEY`가 올바르게 설정되었는지 확인 (공백이나 따옴표 없이)
3. **서버 재시작**: 환경 변수 변경 후 반드시 API 서버를 재시작하세요
4. **파일 권한**: `.env.local` 파일이 읽기 가능한지 확인

### 다른 에러가 발생하면:

- **Gemini API 키 에러**: `GEMINI_API_KEY`가 설정되지 않았습니다 (선택사항)
- **CORS 에러**: `VITE_APP_URL`이 올바르게 설정되었는지 확인 (기본값: `http://localhost:9090`)

## 📚 관련 문서

- [Quick Start Guide](./QUICK_START.md)
- [API Server Usage](./API_SERVER_USAGE.md)
- [AI Error Analysis Troubleshooting](./AI_ERROR_ANALYSIS_TROUBLESHOOTING.md)

