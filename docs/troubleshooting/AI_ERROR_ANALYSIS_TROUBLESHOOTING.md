# AI 에러 분석 실패 해결 가이드

## ❌ "Failed to fetch" 에러 발생 시

"Get AI Fix Suggestions" 버튼을 클릭했을 때 "Failed to fetch" 에러가 발생하는 경우, **API 서버가 실행되지 않았거나 연결할 수 없습니다**.

## 🔍 원인

AI 에러 분석 기능은 **API 서버가 필요**합니다:

1. **프론트엔드**: `http://localhost:9090` (Vite)
2. **API 서버**: `http://localhost:3000` (Next.js) ← **이게 실행되어야 함!**

AI 분석은 API 서버에서 Gemini API를 호출하기 때문에, API 서버가 실행 중이어야 합니다.

## ✅ 해결 방법

### 방법 1: 둘 다 실행 (권장)

터미널에서 다음 명령어 실행:

```bash
npm run dev:all
```

이 명령어는 프론트엔드와 API 서버를 동시에 실행합니다:
- 🌐 프론트엔드: http://localhost:9090
- 🔌 API 서버: http://localhost:3000

### 방법 2: API 서버만 별도 실행

**새 터미널 창 열기** (프론트엔드는 이미 실행 중인 경우):

```bash
cd api
npm run dev
```

API 서버가 `http://localhost:3000`에서 실행됩니다.

### 방법 3: 의존성 설치 후 실행

만약 처음 실행하는 경우:

```bash
# 1. 모든 의존성 설치
npm run install:all

# 2. 프론트엔드 + API 서버 실행
npm run dev:all
```

## 🔧 API 서버 설정 확인

### 1. API 서버 디렉토리 확인

`api/` 디렉토리가 존재하는지 확인:

```bash
ls -la api/
```

### 2. API 서버 의존성 설치

```bash
cd api
npm install
```

### 3. 환경 변수 설정

**`api/.env.local`** 파일이 있는지 확인하고, 없으면 생성:

```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# 프론트엔드 URL (CORS용)
VITE_APP_URL=http://localhost:9090

# Gemini API 키 (AI 에러 분석용)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Gemini API 키 발급

AI 에러 분석을 사용하려면 Gemini API 키가 필요합니다:

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. "Create API Key" 클릭
3. 생성된 키를 복사
4. `api/.env.local`에 추가:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

## 🚦 실행 확인

### API 서버가 실행 중인지 확인

1. 브라우저에서 `http://localhost:3000` 접속
2. 또는 터미널에서 확인:
   ```bash
   curl http://localhost:3000/api/health
   # 또는
   curl http://localhost:3000
   ```

### 프론트엔드에서 API 서버 연결 확인

개발자 도구 (F12) > Console 탭에서:
- 에러 없이 정상 작동하면 성공
- "Failed to fetch" 에러가 있으면 API 서버가 실행되지 않은 것

## 💡 빠른 해결 체크리스트

- [ ] API 서버가 실행 중인가요? (`npm run dev:all` 또는 `cd api && npm run dev`)
- [ ] API 서버가 `http://localhost:3000`에서 실행되고 있나요?
- [ ] `api/.env.local` 파일이 존재하나요?
- [ ] `GEMINI_API_KEY`가 설정되어 있나요?
- [ ] `api/package.json`에 필요한 패키지가 설치되어 있나요? (`cd api && npm install`)

## 🔄 대안: API 서버 없이 에러 확인

API 서버 없이도 배포 에러를 확인할 수 있습니다:

1. **프로젝트 상세 페이지** > "Monitor" 탭
2. "View Logs" 버튼 클릭
3. GitHub Actions 로그에서 직접 에러 확인

## 📚 관련 문서

- [Quick Start Guide](./QUICK_START.md)
- [API Server Usage](./API_SERVER_USAGE.md)
- [AI Error Analysis](./AI_ERROR_ANALYSIS.md)

