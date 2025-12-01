# 여러 에러 해결 가이드

## 발생한 에러들

### 1. 500 Internal Server Error (`:3000/api/project/create`)

**원인**: API 서버에서 500 에러 발생

**가능한 원인들**:
- API 서버가 실행되지 않음
- Supabase 환경 변수 누락 또는 잘못된 설정
- GitHub 토큰 문제
- 데이터베이스 연결 문제

**해결 방법**:

1. **API 서버 실행 확인**
   ```bash
   # 터미널에서 API 서버가 실행 중인지 확인
   # 실행되지 않았다면:
   npm run dev:all
   # 또는
   cd api && npm run dev
   ```

2. **API 서버 환경 변수 확인**
   
   `api/.env.local` 파일 확인:
   ```env
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGc...
   VITE_APP_URL=http://localhost:9090
   ```
   
   파일이 없거나 변수가 누락되었다면:
   ```bash
   cd api
   # .env.local 파일 생성
   # 프론트엔드 .env.local에서 값을 복사 (VITE_ 접두사 제거)
   ```

3. **API 서버 로그 확인**
   - API 서버 터미널에서 상세 에러 메시지 확인
   - 에러 메시지에 따라 추가 조치

### 2. CORS 에러 (GitHub Actions 로그)

**에러 메시지**:
```
Access to fetch at 'https://results-receiver.actions.githubusercontent.com/...' 
from origin 'http://localhost:9090' has been blocked by CORS policy
```

**원인**: GitHub Actions 로그 다운로드 URL은 리다이렉트를 거치며, 브라우저에서 직접 접근할 수 없습니다.

**현재 상황**: `src/utils/github/workflow-logs.ts`의 `getWorkflowRunLogs` 함수가 클라이언트 사이드에서 직접 GitHub API를 호출하고 있습니다.

**해결 방법**:

**방법 1: 에러를 조용히 처리 (권장)**
- 로그를 가져올 수 없으면 에러를 무시하고 GitHub Actions 링크만 제공
- 현재 코드에서 이미 `console.warn`으로 처리되고 있으므로, UI에서는 에러를 표시하지 않도록 수정

**방법 2: API 서버 프록시 (향후 개선)**
- API 서버에 로그 조회 엔드포인트 추가
- 클라이언트는 API 서버를 통해 로그 요청
- API 서버가 GitHub API를 호출하여 로그 반환

**즉시 해결책**: CORS 에러는 예상된 동작이므로, 콘솔에서 무시하고 사용자에게는 GitHub Actions 링크를 제공합니다.

### 3. 403 Forbidden (`api.vercel.com/v9/projects`)

**원인**: Vercel API 토큰이 유효하지 않거나 권한이 없음

**해결 방법**:

1. **Vercel 토큰 확인**
   - Settings > Integrations에서 등록된 Vercel 토큰 확인
   - Vercel Dashboard > Settings > Tokens에서 새 토큰 생성

2. **토큰 권한 확인**
   - Full Access 토큰인지 확인
   - 토큰이 만료되지 않았는지 확인

3. **Integration 재등록**
   ```bash
   # Settings > Integrations에서
   # 1. 기존 Vercel Integration 삭제
   # 2. 새 토큰으로 재등록
   ```

4. **토큰 형식 확인**
   - 토큰이 올바른 형식인지 확인 (`vercel_`로 시작)
   - 공백이나 줄바꿈이 포함되지 않았는지 확인

## 즉시 조치사항

### 1. API 서버 확인 및 재시작

```bash
# 1. API 서버 상태 확인
# 터미널에서 API 서버가 실행 중인지 확인

# 2. 재시작 (필요시)
# 현재 서버 중지 (Ctrl + C)
npm run dev:all

# 3. 환경 변수 확인
cat api/.env.local
```

### 2. CORS 에러 처리

CORS 에러는 예상된 동작입니다. 로그를 가져올 수 없으면 GitHub Actions 링크만 제공하도록 UI를 개선합니다.

### 3. Vercel 토큰 재등록

1. Vercel Dashboard에서 새 토큰 생성
2. Settings > Integrations에서 기존 Integration 삭제
3. 새 토큰으로 재등록

## 체크리스트

- [ ] API 서버가 실행 중인가? (`npm run dev:all`)
- [ ] `api/.env.local` 파일이 존재하는가?
- [ ] Supabase 환경 변수가 올바르게 설정되었는가?
- [ ] API 서버 터미널에서 에러 메시지를 확인했는가?
- [ ] Vercel 토큰이 유효한가? (재등록 권장)
- [ ] CORS 에러는 무시하고 GitHub Actions 링크만 제공하는가?

## 추가 참고

- CORS 에러는 브라우저 보안 정책상 발생하는 것이므로, API 서버를 통한 프록시가 필요합니다.
- 현재는 로그를 가져오지 못해도 GitHub Actions 링크를 통해 직접 확인할 수 있습니다.
- API 서버 에러는 터미널 로그를 확인하여 정확한 원인을 파악해야 합니다.
