# GitHub 로그인 에러 해결 가이드 (nanum.online)

## ❌ 발생한 문제

- ✅ GitHub 로그인 페이지는 정상적으로 나타남
- ❌ 로그인 시 에러 발생
- ❌ 프로젝트 생성이 작동하지 않음
- ❌ 다른 기능들이 작동하지 않음

---

## 🔍 원인 분석

로그인 페이지는 나타나지만 로그인 후 에러가 발생하는 경우, 주로 다음 원인들이 있습니다:

1. **Supabase Redirect URLs 설정 누락**: 가장 흔한 원인
2. **OAuth 콜백 처리 실패**: 인증 후 리다이렉트 실패
3. **세션/토큰 문제**: GitHub provider_token이 제대로 저장되지 않음

---

## ✅ 해결 방법

### 1단계: Supabase Redirect URLs 확인 및 설정 (가장 중요!)

**Supabase 대시보드에서 설정:**

1. [Supabase 대시보드](https://supabase.com/dashboard)에 로그인
2. 프로젝트 선택 (예: `ajqvcrvsgbksrnojmnzo`)
3. 왼쪽 사이드바에서 **Authentication** (🔐 아이콘) 클릭
4. 상단 메뉴에서 **URL Configuration** 클릭
5. **Redirect URLs** 섹션 확인

**다음 URL들이 모두 추가되어 있는지 확인:**

```
https://nanum.online
https://nanum.online/auth/callback
https://www.nanum.online
https://www.nanum.online/auth/callback
```

**없다면 추가:**

1. **Add URL** 버튼 클릭
2. 각 URL을 하나씩 추가:
   - `https://nanum.online`
   - `https://nanum.online/auth/callback`
   - `https://www.nanum.online` (선택사항)
   - `https://www.nanum.online/auth/callback` (선택사항)
3. **Save** 버튼 클릭

> ⚠️ **중요**: 
> - URL 끝에 슬래시(`/`) 없이 정확히 입력
> - HTTPS로 시작하는지 확인
> - `/auth/callback` 경로가 반드시 포함되어야 함

---

### 2단계: Supabase Site URL 확인

**Authentication > URL Configuration** 페이지에서:

1. **Site URL** 필드 확인
2. `https://nanum.online`으로 설정되어 있는지 확인
3. 다르다면 수정 후 **Save** 클릭

---

### 3단계: GitHub OAuth 앱 Callback URL 확인

**GitHub OAuth 앱 설정 확인:**

1. [GitHub 개발자 설정](https://github.com/settings/developers) 접속
2. **OAuth Apps** 클릭
3. 사용 중인 OAuth 앱 선택
4. **Authorization callback URL** 확인

**다음과 같이 설정되어 있어야 함:**

```
https://ajqvcrvsgbksrnojmnzo.supabase.co/auth/v1/callback
```

> 💡 **팁**: 이 URL은 Supabase 대시보드 > Authentication > Providers > GitHub에서도 확인할 수 있습니다.

---

### 4단계: Vercel 환경 변수 확인

**Vercel 대시보드에서 확인:**

1. [Vercel 대시보드](https://vercel.com/dashboard) → 프로젝트 선택
2. **Settings** → **Environment Variables**
3. 다음 변수들이 **Production** 환경에 설정되어 있는지 확인:

```
VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_APP_URL=https://nanum.online
```

**확인 사항:**

- [ ] `VITE_APP_URL`이 `https://nanum.online`으로 설정되어 있음
- [ ] 모든 변수가 **Production** 환경에 설정되어 있음
- [ ] 변수 값에 공백이나 따옴표가 없음

---

### 5단계: 재배포 및 테스트

**환경 변수나 Supabase 설정을 변경했다면 재배포 필요:**

```bash
# Git push로 자동 재배포
git commit --allow-empty -m "Trigger redeploy after Supabase config update"
git push origin main
```

또는 Vercel 대시보드에서:
- **Deployments** 탭 → 최신 배포의 **...** → **Redeploy** (Build Cache 체크 해제)

**테스트:**

1. 브라우저 캐시 클리어: `Cmd + Shift + R` (Mac) 또는 `Ctrl + Shift + R` (Windows/Linux)
2. `https://nanum.online` 접속
3. **Login with GitHub** 클릭
4. GitHub 로그인 완료
5. `/auth/callback`으로 리다이렉트되는지 확인
6. 대시보드로 이동되는지 확인

---

## 🔧 추가 문제 해결

### 문제 1: "redirect_uri_mismatch" 에러

**증상:**
```
The redirect_uri MUST match the registered callback URL for this application.
```

**해결:**

1. GitHub OAuth 앱의 **Authorization callback URL** 확인
2. Supabase의 Callback URL과 정확히 일치하는지 확인:
   - Supabase: `https://ajqvcrvsgbksrnojmnzo.supabase.co/auth/v1/callback`
   - GitHub OAuth 앱에도 동일하게 설정
3. 공백이나 슬래시 차이 확인

### 문제 2: 로그인 후 무한 로딩 또는 에러 페이지

**원인**: Supabase Redirect URLs에 `/auth/callback` 경로가 누락됨

**해결:**

1. Supabase 대시보드 > Authentication > URL Configuration
2. Redirect URLs에 `https://nanum.online/auth/callback` 추가
3. Save 클릭
4. 브라우저 캐시 클리어 후 재시도

### 문제 3: "GitHub token not found" 에러

**증상:**
```
GitHub token not found. This may happen when switching accounts.
```

**해결:**

1. 완전히 로그아웃
2. 브라우저 개발자 도구 (F12) 열기
3. **Application** 탭 → **Local Storage** → `https://nanum.online` 선택
4. 모든 항목 삭제
5. **Cookies**도 모두 삭제
6. 페이지 새로고침 후 GitHub로 재로그인

### 문제 4: 로그인은 되지만 프로젝트 생성이 안 됨

**확인 사항:**

1. 브라우저 콘솔에서 실제 에러 메시지 확인
2. Network 탭에서 실패한 API 요청 확인
3. Supabase 대시보드 > Authentication > Logs에서 인증 로그 확인

---

## 📋 체크리스트

문제 해결 후 다음을 확인하세요:

- [ ] Supabase Redirect URLs에 `https://nanum.online/auth/callback` 추가됨
- [ ] Supabase Site URL이 `https://nanum.online`으로 설정됨
- [ ] GitHub OAuth 앱의 Callback URL이 Supabase Callback URL과 일치함
- [ ] Vercel 환경 변수 `VITE_APP_URL`이 `https://nanum.online`으로 설정됨
- [ ] 재배포 완료
- [ ] 브라우저 캐시 클리어 후 테스트
- [ ] GitHub 로그인 성공
- [ ] `/auth/callback`으로 정상 리다이렉트됨
- [ ] 대시보드로 이동됨
- [ ] 프로젝트 생성이 작동함

---

## 🆘 여전히 문제가 있나요?

위 단계를 모두 확인했는데도 문제가 해결되지 않으면:

1. **브라우저 개발자 도구에서 실제 에러 확인:**
   - Console 탭에서 빨간색 에러 메시지 확인
   - Network 탭에서 실패한 요청 확인 (상태 코드, 응답 메시지)

2. **Supabase 로그 확인:**
   - Supabase 대시보드 > Authentication > Logs
   - 최근 인증 시도 로그 확인

3. **Vercel 배포 로그 확인:**
   - Vercel 대시보드 > Deployments > 최신 배포 클릭
   - 빌드 로그 및 런타임 로그 확인

---

## 📝 관련 문서

- [Supabase 401 Unauthorized 해결 가이드](./SUPABASE_401_UNAUTHORIZED_FIX.md)
- [GitHub OAuth 설정 가이드](../integrations/GITHUB_OAUTH_SETUP.md)
- [GitHub Token 문제 해결](./GITHUB_TOKEN_TROUBLESHOOTING.md)

