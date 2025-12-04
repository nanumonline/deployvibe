# Supabase 401 Unauthorized 에러 해결 가이드 (Vercel 배포)

## ❌ 발생한 에러

```
GET https://ajqvcrvsgbksrnojmnzo.supabase.co/auth/v1/user 401 (Unauthorized)
```

이 에러는 Vercel에 배포한 애플리케이션에서 Supabase 인증 API를 호출할 때 인증되지 않았다는 의미입니다.

> 💡 **참고**: 이 가이드는 **Vercel 자동 배포** 환경을 기준으로 작성되었습니다. (git push → 자동 배포)

---

## 🔍 문제 원인

401 Unauthorized 에러는 주로 다음과 같은 이유로 발생합니다:

1. **Supabase Site URL 설정 누락**: 프로덕션 도메인이 Supabase에 등록되지 않음
2. **Redirect URLs 설정 누락**: 인증 후 리다이렉트할 URL이 등록되지 않음
3. **환경 변수 문제**: 빌드 시점에 환경 변수가 제대로 포함되지 않음
4. **CORS 설정 문제**: Supabase가 해당 도메인에서의 요청을 허용하지 않음

---

## ✅ 해결 방법

### 1단계: Supabase Site URL 설정

Supabase 대시보드에서 프로덕션 도메인을 Site URL로 설정해야 합니다.

**단계:**

1. [Supabase 대시보드](https://supabase.com/dashboard)에 로그인
2. 프로젝트 선택 (예: `ajqvcrvsgbksrnojmnzo`)
3. 왼쪽 사이드바에서 **Authentication** (🔐 아이콘) 클릭
4. 상단 메뉴에서 **URL Configuration** 클릭
5. **Site URL** 필드 확인 및 수정:
   - 현재: `http://localhost:9090` (개발 환경)
   - **실제 사용하는 도메인으로 설정**: 
     - 커스텀 도메인 사용 시: `https://nanum.online` ✅
     - Vercel 기본 도메인만 사용 시: `https://your-project.vercel.app`

> 💡 **팁**: 
> - Site URL은 인증이 성공한 후 기본적으로 리다이렉트할 URL입니다
> - **커스텀 도메인(nanum.online)을 사용한다면, nanum.online으로 설정하세요**
> - Vercel은 기본적으로 `project.vercel.app` 도메인도 제공하지만, 커스텀 도메인을 사용하는 것이 일반적입니다

---

### 2단계: Redirect URLs에 프로덕션 도메인 추가

인증 콜백을 처리하기 위해 Redirect URLs에 프로덕션 도메인을 추가해야 합니다.

**단계:**

1. **Authentication > URL Configuration** 페이지에서
2. **Redirect URLs** 섹션 찾기
3. **Add URL** 버튼 클릭
4. **실제 사용하는 도메인**을 추가:

   **커스텀 도메인 사용 시 (nanum.online):**
   ```
   https://nanum.online
   https://nanum.online/auth/callback
   https://www.nanum.online
   https://www.nanum.online/auth/callback
   ```

   **Vercel 기본 도메인만 사용 시:**
   ```
   https://your-project.vercel.app
   https://your-project.vercel.app/auth/callback
   ```

5. **Save** 버튼 클릭

> ⚠️ **중요**: 
> - **실제로 사용하는 도메인만 추가하세요** (커스텀 도메인 사용 시 커스텀 도메인, 기본 도메인만 사용 시 기본 도메인)
> - `www` 포함/미포함 버전 모두 추가 권장 (커스텀 도메인 사용 시)
> - URL 끝에 슬래시(`/`) 없이 정확히 입력
> - HTTPS로 시작하는지 확인

---

### 3단계: Vercel 환경 변수 설정 (중요!)

Vercel에서 배포하는 경우, **Vercel 대시보드에서 환경 변수를 설정**해야 합니다. 로컬 `.env.local` 파일만으로는 충분하지 않습니다.

**Vercel 대시보드에서 환경 변수 설정:**

1. [Vercel 대시보드](https://vercel.com/dashboard)에 로그인
2. 프로젝트 선택
3. **Settings** 탭 클릭
4. 왼쪽 메뉴에서 **Environment Variables** 클릭
5. 다음 환경 변수들을 **Production** 환경에 추가:

   **커스텀 도메인 사용 시 (nanum.online):**
   ```
   VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_APP_URL=https://nanum.online
   ```

   **Vercel 기본 도메인만 사용 시:**
   ```
   VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_APP_URL=https://your-project.vercel.app
   ```

   > ⚠️ **중요**: 
   > - **`VITE_APP_URL`은 실제로 사용하는 도메인으로 설정하세요**
   > - 커스텀 도메인(nanum.online)을 사용한다면 `https://nanum.online`으로 설정 ✅
   > - `project.vercel.app`으로 변경할 필요는 없습니다
   > - 각 변수를 개별적으로 추가
   > - **Environment**를 **Production**으로 선택 (또는 **All**로 선택하여 모든 환경에 적용)
   > - **Save** 버튼 클릭

6. 환경 변수 추가 후 **새 배포 트리거**:
   - GitHub에 push하면 자동으로 재배포됩니다
   - 또는 Vercel 대시보드에서 **Deployments** 탭 → **Redeploy** 클릭

**확인 사항:**

1. Vercel 대시보드에서 환경 변수가 올바르게 설정되었는지 확인
2. `VITE_SUPABASE_ANON_KEY`가 올바른지 확인 (Supabase 대시보드 > Settings > API에서 확인 가능)
3. 환경 변수는 **Production** 환경에 설정되어 있는지 확인

---

### 4단계: GitHub에 Push하여 자동 재배포

Vercel 환경 변수를 설정한 후, **새로운 배포를 트리거**해야 합니다.

**방법 1: Git Push (권장)**

```bash
# 변경사항 커밋 (환경 변수 변경이 필요 없으면 빈 커밋도 가능)
git commit --allow-empty -m "Trigger Vercel redeploy with new env vars"
git push origin main
```

GitHub Actions가 자동으로 실행되어 Vercel에 배포됩니다.

**방법 2: Vercel 대시보드에서 재배포**

1. Vercel 대시보드 → 프로젝트 선택
2. **Deployments** 탭 클릭
3. 최신 배포의 **...** 메뉴 클릭
4. **Redeploy** 선택
5. **Use existing Build Cache** 체크 해제 (환경 변수 반영을 위해)
6. **Redeploy** 버튼 클릭

**배포 확인:**

1. Vercel 대시보드의 **Deployments** 탭에서 배포 상태 확인
2. 배포 완료 후 브라우저에서 사이트 접속
3. 브라우저 개발자 도구 콘솔에서 환경 변수 확인:

```javascript
// 브라우저 콘솔에서
console.log('URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET');
```

---

### 5단계: 브라우저 캐시 클리어

배포 후 브라우저 캐시를 클리어하여 새로운 빌드가 로드되도록 합니다.

**방법:**

- **하드 리프레시**: `Ctrl + Shift + R` (Windows/Linux) 또는 `Cmd + Shift + R` (Mac)
- **브라우저 개발자 도구**: Network 탭에서 "Disable cache" 체크
- **시크릿 모드**: 새 시크릿 창에서 테스트

---

## 🔧 추가 문제 해결

### 문제 1: 여전히 401 에러가 발생함

**확인 사항:**

1. **Supabase 대시보드에서 설정 확인:**
   - Authentication > URL Configuration
   - Site URL과 Redirect URLs에 `https://nanum.online`이 정확히 등록되어 있는지 확인

2. **Vercel 환경 변수 확인:**
   - Vercel 대시보드 > Settings > Environment Variables
   - Production 환경에 다음이 설정되어 있는지 확인:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_APP_URL`

3. **브라우저에서 환경 변수 확인:**
   - 브라우저 개발자 도구 콘솔에서:
     ```javascript
     console.log('URL:', import.meta.env.VITE_SUPABASE_URL);
     console.log('KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING');
     ```
   - 값이 `undefined`이면 Vercel 환경 변수가 제대로 설정되지 않은 것입니다

4. **ANON_KEY 확인:**
   - Supabase 대시보드 > Settings > API
   - `anon` `public` 키를 복사하여 Vercel 환경 변수와 비교

### 문제 2: 로그인 후 리다이렉트가 작동하지 않음

**원인**: Redirect URLs 설정 누락 또는 잘못된 URL

**해결:**

1. Supabase 대시보드 > Authentication > URL Configuration
2. Redirect URLs에 다음 모두 추가:
   - `https://nanum.online`
   - `https://nanum.online/auth/callback`
   - `https://www.nanum.online`
   - `https://www.nanum.online/auth/callback`
3. Save 클릭
4. 브라우저 캐시 클리어 후 다시 시도

### 문제 3: CORS 에러 발생

**증상:**
```
Access to fetch at 'https://ajqvcrvsgbksrnojmnzo.supabase.co/...' 
from origin 'https://nanum.online' has been blocked by CORS policy
```

**해결:**

1. Supabase Site URL과 Redirect URLs에 `https://nanum.online`이 정확히 등록되어 있는지 확인
2. URL 끝에 슬래시(`/`)가 없는지 확인
3. HTTPS 프로토콜을 사용하는지 확인 (HTTP 아님)

---

## 📋 체크리스트

문제 해결 후 다음을 확인하세요:

- [ ] Supabase 대시보드에서 Site URL에 **실제 사용하는 도메인** 설정됨
  - [ ] 커스텀 도메인 사용 시: `https://nanum.online` ✅
  - [ ] 기본 도메인만 사용 시: `https://your-project.vercel.app`
- [ ] Redirect URLs에 **실제 사용하는 도메인** 및 `/auth/callback` 경로 추가됨
- [ ] **Vercel 대시보드에서 Production 환경 변수 설정됨**:
  - [ ] `VITE_SUPABASE_URL`
  - [ ] `VITE_SUPABASE_ANON_KEY`
  - [ ] `VITE_APP_URL` (실제 사용하는 도메인으로 설정)
- [ ] GitHub에 push하여 자동 재배포 완료
- [ ] Vercel 배포 로그에서 빌드 성공 확인
- [ ] 브라우저 캐시 클리어 후 테스트
- [ ] 배포된 사이트에서 로그인이 정상 작동함

> 💡 **커스텀 도메인 사용 시**: nanum.online을 사용한다면 모든 설정에서 nanum.online을 사용하세요. `project.vercel.app`으로 변경할 필요는 없습니다!

---

## 💡 참고 사항

### 개발 환경 vs 프로덕션 환경

- **개발 환경**: `http://localhost:9090` 사용
- **프로덕션 환경**: 
  - 커스텀 도메인 사용 시: `https://nanum.online` ✅
  - Vercel 기본 도메인만 사용 시: `https://your-project.vercel.app`
- 두 환경 모두 Supabase Redirect URLs에 등록되어 있어야 합니다

### 커스텀 도메인 사용 시 주의사항

**커스텀 도메인(nanum.online)을 Vercel에 등록했다면:**

1. ✅ **Supabase Site URL**: `https://nanum.online`으로 설정
2. ✅ **Supabase Redirect URLs**: `https://nanum.online` 및 `/auth/callback` 경로 추가
3. ✅ **Vercel 환경 변수 `VITE_APP_URL`**: `https://nanum.online`으로 설정
4. ❌ **`project.vercel.app`으로 변경할 필요 없음** - nanum.online을 그대로 사용하세요!

Vercel은 기본적으로 `project.vercel.app` 도메인도 제공하지만, 커스텀 도메인을 사용하는 경우 커스텀 도메인으로 모든 설정을 통일하는 것이 좋습니다.

### Vercel 환경 변수 설정

Vercel에서는 **대시보드에서 환경 변수를 설정**해야 합니다:

1. **로컬 `.env.local`**: 개발 환경에서만 사용
2. **Vercel 대시보드**: 프로덕션 배포에 사용
3. **GitHub Actions**: `vercel pull` 명령어로 Vercel 환경 변수를 가져옴

### 환경 변수 빌드 시점 포함

Vite는 빌드 시점에 `VITE_` 접두사가 있는 환경 변수를 JavaScript 번들에 포함시킵니다. 

**Vercel 배포 시:**
- GitHub Actions에서 `vercel pull --environment=production` 실행
- Vercel에 설정된 환경 변수가 `.env.local` 파일로 다운로드됨
- 빌드 시 이 환경 변수가 번들에 포함됨
- 따라서 **Vercel 대시보드에서 환경 변수를 설정한 후 재배포**가 필요합니다

### Supabase 대시보드 확인

문제가 계속되면 Supabase 대시보드에서 다음을 확인:

1. **Authentication > URL Configuration**
   - Site URL
   - Redirect URLs

2. **Settings > API**
   - Project URL
   - API Keys (anon public 키)

---

## 🆘 여전히 문제가 있나요?

위 단계를 모두 확인했는데도 문제가 해결되지 않으면:

1. 브라우저 개발자 도구 콘솔의 전체 에러 메시지 확인
2. Network 탭에서 Supabase API 요청의 응답 헤더 확인
3. Supabase 대시보드의 로그 확인 (Authentication > Logs)

---

## 📝 관련 문서

- [Vercel Token 설정 가이드](../integrations/VERCEL_TOKEN_SETUP_GUIDE.md)
- [GitHub OAuth 설정 가이드](../integrations/GITHUB_OAUTH_SETUP.md)
- [환경 변수 설정 가이드](../env/ENV_VARIABLES_FIX.md)

## 🔍 Vercel 배포 워크플로우 이해하기

현재 프로젝트는 다음과 같이 자동 배포됩니다:

1. **Git Push** → GitHub Actions 트리거
2. **GitHub Actions 워크플로우 실행**:
   - `vercel pull --environment=production`: Vercel 환경 변수 가져오기
   - `vercel build --prod`: 프로덕션 빌드
   - `vercel deploy --prebuilt --prod`: Vercel에 배포
3. **Vercel 배포 완료**

따라서 환경 변수는 **Vercel 대시보드에서 설정**해야 하며, 변경 후에는 **새 배포가 필요**합니다.

