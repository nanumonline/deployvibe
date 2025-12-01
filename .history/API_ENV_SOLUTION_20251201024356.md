# API 서버 환경 변수 로드 해결 방법

## ✅ 완료된 작업

API 서버가 루트 디렉토리의 `.env.local` 파일을 자동으로 읽도록 설정했습니다.

### 변경 사항

1. **`api/next.config.js`** - `dotenv`로 루트 `.env.local` 로드
2. **`api/load-env.js`** - 환경 변수 로드 스크립트 생성
3. **`api/package.json`** - dev 스크립트 수정하여 시작 전 환경 변수 로드

## 🔧 작동 방식

### 1. `next.config.js`에서 자동 로드
Next.js 시작 시 루트 `.env.local` 파일을 자동으로 로드합니다.

### 2. `load-env.js` 스크립트
dev 스크립트에서 Next.js 시작 전에 환경 변수를 로드합니다.

### 3. 환경 변수 fallback
`api/utils/supabase.ts`에서 `VITE_` 접두사가 있어도 읽을 수 있도록 fallback 지원.

## 🚀 다음 단계: API 서버 재시작

**중요**: 환경 변수 설정을 변경했으므로 API 서버를 재시작해야 합니다:

```bash
# 현재 실행 중인 서버 중지 (Ctrl + C)
# 재시작
npm run dev:all
```

## 📝 확인 방법

API 서버 시작 시 콘솔에서 다음 메시지가 보여야 합니다:
```
✅ Loaded environment variables from root .env.local
```

## 🔍 문제 해결

### 여전히 "Missing Supabase environment variables" 에러가 발생하면:

1. **API 서버 완전히 재시작** (중요!)
   ```bash
   # Ctrl + C로 서버 중지
   npm run dev:all
   ```

2. **루트 `.env.local` 파일 확인**
   ```bash
   cat .env.local | grep SUPABASE
   ```
   
   다음이 있어야 합니다:
   - `SUPABASE_URL=...` 또는
   - `VITE_SUPABASE_URL=...` (fallback)

3. **환경 변수 로드 확인**
   API 서버 시작 시 콘솔에서 로드 메시지 확인

## 💡 참고

- CSP 경고는 브라우저 확장 프로그램으로 인한 것이므로 무시해도 됩니다
- 500 에러는 API 서버가 환경 변수를 읽지 못해서 발생한 것입니다
- 환경 변수를 설정한 후에는 **반드시 서버를 재시작**해야 합니다
