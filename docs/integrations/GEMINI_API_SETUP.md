# Gemini API 키 설정 가이드

## ❌ 현재 문제

"Re-analyze" 버튼을 클릭해도 항상 같은 일반적인 분석만 나오고, 실제 구체적인 해결책이 제공되지 않는 경우, **Gemini API 키가 설정되지 않았거나** API 호출이 실패하고 있을 가능성이 높습니다.

## ✅ 해결 방법

### 1단계: Gemini API 키 발급

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. Google 계정으로 로그인 (없으면 계정 생성)
3. "Create API Key" 버튼 클릭
4. 프로젝트 선택 또는 새 프로젝트 생성
5. 생성된 API 키를 복사

### 2단계: API 서버 환경 변수에 추가

`api/.env.local` 파일을 열고 다음을 추가하세요:

```env
# 기존 환경 변수들...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
VITE_APP_URL=http://localhost:9090

# Gemini API 키 추가
GEMINI_API_KEY=AIzaSy...복사한_API_키...
```

### 3단계: API 서버 재시작

환경 변수를 변경했으므로 **반드시 API 서버를 재시작**해야 합니다:

```bash
# 현재 실행 중인 서버 중지 (Ctrl + C)
# 그 다음 다시 시작
npm run dev:all
```

또는 API 서버만:

```bash
cd api
npm run dev
```

### 4단계: 테스트

1. 브라우저를 새로고침 (F5)
2. "Get AI Fix Suggestions" 버튼 클릭
3. 이제 **구체적인 분석과 해결 방법**이 표시되어야 합니다!

## 🔍 문제 진단

### 문제 1: API 키가 없는 경우

API 서버 터미널에서 다음과 같은 에러가 보이면:

```
Gemini API Error: Error: GEMINI_API_KEY environment variable is not set
```

→ `GEMINI_API_KEY`가 설정되지 않았습니다. 위의 1-3단계를 따라 설정하세요.

### 문제 2: 모델 이름 에러 (404 Not Found)

API 서버 터미널에서 다음과 같은 에러가 보이면:

```
Error fetching from https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent: [404 Not Found] models/gemini-1.5-flash is not found
```

→ **모델 이름이 잘못되었거나 현재 API 버전에서 지원되지 않습니다.**

**해결 방법:**

`api/.env.local` 파일에 모델 이름을 명시적으로 설정하세요:

```env
# Gemini API 키
GEMINI_API_KEY=AIzaSy...

# 모델 이름 (선택사항, 기본값: gemini-1.5-flash-latest)
GEMINI_MODEL=gemini-1.5-flash-latest
```

**사용 가능한 모델 이름:**
- `gemini-1.5-flash-latest` (권장, 가장 빠름)
- `gemini-1.5-pro` (더 정확하지만 느림)
- `gemini-pro` (구버전, 호환성용)

설정 후 **API 서버를 재시작**하세요.

### 다른 에러 메시지가 보이면?

API 서버 터미널에서 실제 에러 메시지를 확인하고, 해당 에러에 맞는 해결 방법을 적용하세요.

## 💡 개선된 에러 메시지

이제 AI 분석이 실패하면:

1. **Gemini API 키가 없는 경우**: API 키 설정 방법이 명확하게 안내됩니다
2. **다른 에러인 경우**: 실제 에러 메시지와 함께 구체적인 해결 방법이 제공됩니다
3. **API 서버 로그**: 터미널에서 상세한 에러 정보를 확인할 수 있습니다

## 📋 완성된 `api/.env.local` 예시

```env
# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 프론트엔드 URL (CORS용)
VITE_APP_URL=http://localhost:9090

# Gemini API 키 (AI 에러 분석용)
GEMINI_API_KEY=AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz123456789

# Gemini 모델 이름 (선택사항, 기본값: gemini-1.5-flash-latest)
# 사용 가능한 모델: gemini-1.5-flash-latest, gemini-1.5-pro, gemini-pro
GEMINI_MODEL=gemini-1.5-flash-latest
```

## 🎯 확인 체크리스트

- [ ] Gemini API 키가 발급되었나요?
- [ ] `api/.env.local` 파일에 `GEMINI_API_KEY`가 추가되었나요?
- [ ] API 서버를 재시작했나요? (중요!)
- [ ] 브라우저를 새로고침했나요?
- [ ] "Get AI Fix Suggestions" 버튼을 다시 클릭해봤나요?

## 📚 관련 문서

- [API Server Environment Setup](./API_SERVER_ENV_SETUP.md)
- [AI Error Analysis](./AI_ERROR_ANALYSIS.md)
- [API Server Usage](./API_SERVER_USAGE.md)

