# GitHub OAuth Provider 설정 가이드

이 가이드는 Supabase에서 GitHub OAuth 인증을 설정하는 방법을 단계별로 설명합니다.

## 📋 전체 프로세스 개요

GitHub OAuth 설정은 크게 3단계로 이루어집니다:
1. **Supabase에서 Callback URL 확인**
2. **GitHub에서 OAuth 앱 생성**
3. **Supabase에 GitHub 인증 정보 입력**

---

## 1️⃣ Supabase에서 Callback URL 확인

### 단계:
1. [Supabase 대시보드](https://supabase.com/dashboard)에 로그인
2. 프로젝트 선택
3. 왼쪽 사이드바에서 **Authentication** 아이콘 클릭
4. **Providers** 섹션 클릭
5. **GitHub** 항목을 펼치기 (클릭)
6. **Callback URL** 확인 및 복사
   - 형식: `https://<project-ref>.supabase.co/auth/v1/callback`
   - 예시: `https://ajqvcrvsgbksrnojmnzo.supabase.co/auth/v1/callback`

> 💡 **팁**: Callback URL 옆에 "Copy" 버튼이 있으면 클릭해서 복사하세요!

---

## 2️⃣ GitHub에서 OAuth 앱 생성

### 단계:
1. [GitHub 개발자 설정 페이지](https://github.com/settings/developers)로 이동
2. 왼쪽 메뉴에서 **OAuth Apps** 클릭
3. **New OAuth App** 버튼 클릭 (또는 **Register a new application**)

### 입력해야 할 정보:
- **Application name**: 앱 이름 (예: "DeployVibe")
- **Homepage URL**: 앱의 홈페이지 URL
  - 개발 환경: `http://localhost:9090`
  - 프로덕션: 실제 배포 URL
- **Authorization callback URL**: **1단계에서 복사한 Supabase Callback URL**을 붙여넣기
  - 예: `https://ajqvcrvsgbksrnojmnzo.supabase.co/auth/v1/callback`
- **Enable Device Flow**: 체크하지 않음 (기본값)

4. **Register application** 버튼 클릭

### 인증 정보 복사:
- **Client ID**: 자동으로 생성됨, 복사해서 저장
- **Client Secret**: **"Generate a new client secret"** 버튼 클릭 후 생성된 값 복사
  - ⚠️ **중요**: 이 값은 한 번만 표시되므로 반드시 복사해서 안전한 곳에 저장하세요!

---

## 3️⃣ Supabase에 GitHub 인증 정보 입력

### 단계:
1. [Supabase 대시보드](https://supabase.com/dashboard)로 돌아가기
2. 왼쪽 사이드바에서 **Authentication** (🔐 아이콘) 클릭
3. **Providers** 섹션 클릭
4. **GitHub** 항목을 클릭하여 펼치기
5. ⚠️ **중요**: **GitHub Enabled** 토글을 **ON** (파란색)으로 변경
   - 이 토글이 OFF 상태면 GitHub 로그인이 작동하지 않습니다!
6. 다음 정보 입력:
   - **GitHub Client ID**: 2단계에서 복사한 Client ID
     - 예: `Iv1.8a61f9b3a7aba766`
   - **GitHub Client Secret**: 2단계에서 복사한 Client Secret
     - 예: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
   - ⚠️ **주의사항**:
     - 공백이나 따옴표 없이 정확히 입력
     - Client Secret은 한 번만 표시되므로 정확히 복사했는지 확인
7. **Save** 버튼 클릭
8. 저장 성공 메시지 확인

---

## ✅ 설정 완료 확인

설정이 완료되면:
- 랜딩 페이지에서 "Login with GitHub" 버튼 클릭
- GitHub 로그인 화면이 나타나면 성공!
- 로그인 후 `/auth/callback`으로 리다이렉트되어 인증 완료

---

## 🔧 문제 해결

### ⚠️ 문제: "Unsupported provider: provider is not enabled" 오류
**원인**: Supabase에서 GitHub provider가 활성화되지 않았거나, Client ID/Secret이 입력되지 않음

**해결 방법 (단계별)**:

1. **Supabase 대시보드 접속**
   - [Supabase 대시보드](https://supabase.com/dashboard)에 로그인
   - 프로젝트 선택

2. **Authentication 설정으로 이동**
   - 왼쪽 사이드바에서 **Authentication** (🔐 아이콘) 클릭
   - **Providers** 섹션 클릭

3. **GitHub Provider 활성화**
   - 목록에서 **GitHub** 찾기
   - **GitHub** 항목을 클릭하여 펼치기
   - **GitHub Enabled** 토글을 **ON** (파란색)으로 변경
   - ⚠️ **중요**: 토글이 OFF 상태면 GitHub 로그인이 작동하지 않습니다!

4. **Client ID와 Secret 입력 확인**
   - **GitHub Client ID** 필드에 GitHub에서 복사한 Client ID 입력
   - **GitHub Client Secret** 필드에 GitHub에서 복사한 Client Secret 입력
   - ⚠️ **주의**: 
     - 공백이나 따옴표 없이 정확히 입력
     - Client Secret은 한 번만 표시되므로 정확히 복사했는지 확인

5. **저장**
   - **Save** 버튼 클릭
   - 저장 성공 메시지 확인

6. **테스트**
   - 브라우저를 새로고침하고 다시 로그인 시도
   - GitHub 로그인 화면이 나타나면 성공!

**여전히 안 되면**:
- Supabase 대시보드에서 GitHub provider 설정을 다시 확인
- Client ID와 Secret을 다시 복사해서 입력
- 브라우저 캐시 삭제 후 재시도

---

### 문제: "redirect_uri_mismatch" 오류
**원인**: GitHub OAuth 앱의 Callback URL과 Supabase의 Callback URL이 일치하지 않음

**해결**:
1. GitHub OAuth 앱 설정에서 Callback URL이 정확한지 확인
2. Supabase의 Callback URL과 정확히 일치하는지 확인 (공백, 슬래시 등 주의)
3. GitHub OAuth 앱 설정에서 Callback URL을 수정한 경우, 변경사항 저장 확인

### 문제: 로그인 후 리다이렉트가 안 됨
**원인**: Supabase Redirect URL 설정 누락

**해결**:
1. Supabase 대시보드 > Authentication > **URL Configuration** 클릭
2. **Redirect URLs** 섹션에서 **Add URL** 클릭
3. 다음 URL 추가:
   - 개발: `http://localhost:9090/auth/callback`
   - 프로덕션: `https://your-domain.com/auth/callback`
4. **Save** 클릭

### 문제: "Invalid client" 오류
**원인**: Client ID 또는 Client Secret이 잘못 입력됨

**해결**:
1. GitHub에서 Client ID와 Client Secret을 다시 확인
2. Supabase 설정에서 정확히 입력했는지 확인 (공백, 따옴표 등 주의)
3. Client Secret을 새로 생성해서 다시 입력해보기

---

## 📝 추가 참고사항

### 개발 환경 vs 프로덕션 환경
- **개발 환경**: `http://localhost:9090` 사용
- **프로덕션 환경**: 실제 도메인 사용
- 각 환경마다 GitHub OAuth 앱을 별도로 만들거나, Callback URL에 여러 URL을 추가할 수 있습니다

### 보안 주의사항
- Client Secret은 절대 공개 저장소에 커밋하지 마세요
- `.env.local` 파일은 `.gitignore`에 포함되어 있어야 합니다
- 프로덕션에서는 환경 변수로 관리하세요

---

## 🎉 완료!

이제 GitHub OAuth 인증이 설정되었습니다. 사용자들이 GitHub 계정으로 로그인할 수 있습니다!

