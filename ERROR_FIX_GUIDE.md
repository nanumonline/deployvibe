# 에러 해결 가이드

## 발생한 에러들

### 1. 500 Internal Server Error (`/api/project/create`)

**원인**: API 서버가 실행되지 않았거나, 환경 변수 문제, 또는 코드 에러

**해결 방법**:

1. **API 서버 실행 확인**
   ```bash
   # API 서버가 실행 중인지 확인
   # 터미널에서 API 서버 로그 확인
   ```

2. **API 서버 환경 변수 확인**
   - `api/.env.local` 파일이 있는지 확인
   - 다음 변수들이 설정되어 있는지 확인:
     ```env
     SUPABASE_URL=https://xxxxx.supabase.co
     SUPABASE_ANON_KEY=eyJhbGc...
     VITE_APP_URL=http://localhost:9090
     ```

3. **API 서버 재시작**
   ```bash
   # 현재 서버 중지 (Ctrl + C)
   cd api
   npm run dev
   # 또는 루트에서
   npm run dev:all
   ```

### 2. CORS 에러 (GitHub Actions 로그)

**원인**: 브라우저에서 직접 GitHub Actions 로그 다운로드 URL로 접근할 수 없음

**문제**: GitHub API의 로그 다운로드 URL은 리다이렉트되어 CORS 문제가 발생합니다.

**해결 방법**: 로그는 **서버 사이드에서만 가져와야** 합니다. 클라이언트에서 직접 호출하지 말고, API 서버를 통해 가져와야 합니다.

**현재 상황**: `src/utils/github/workflow-logs.ts`의 `getWorkflowRunLogs` 함수가 클라이언트 사이드에서 직접 GitHub API를 호출하고 있습니다.

**해결책**: API 서버에 로그 조회 엔드포인트를 만들거나, 기존 방식 사용 시 에러를 무시하고 GitHub Actions 링크만 제공

### 3. 403 Forbidden (`api.vercel.com/v9/projects`)

**원인**: Vercel API 토큰이 잘못되었거나 권한이 없음

**해결 방법**:

1. **Vercel 토큰 확인**
   - Integration에서 저장된 Vercel 토큰이 유효한지 확인
   - Vercel Dashboard > Settings > Tokens에서 새 토큰 생성

2. **토큰 권한 확인**
   - Full Access 토큰인지 확인
   - 토큰이 만료되지 않았는지 확인

3. **Integration 재등록**
   - Settings > Integrations에서 Vercel Integration 삭제 후 재등록

## 권장 조치사항

1. **API 서버 실행**: `npm run dev:all`로 프론트엔드와 API 서버를 모두 실행
2. **환경 변수 확인**: `api/.env.local` 파일 확인
3. **에러 로그 확인**: API 서버 터미널에서 상세 에러 메시지 확인
4. **CORS 문제**: GitHub Actions 로그는 서버 사이드에서만 처리

## 임시 해결책

현재 GitHub Actions 로그가 CORS 에러로 가져와지지 않으면, GitHub Actions 페이지 링크만 제공하고 로그는 직접 확인하도록 안내하는 것이 좋습니다.
