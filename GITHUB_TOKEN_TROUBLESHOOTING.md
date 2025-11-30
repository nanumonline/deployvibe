# GitHub Token 문제 해결 가이드

## 문제 상황

"GitHub token not found" 에러가 발생하는 경우, 다음과 같은 원인이 있을 수 있습니다:

### 1. 로그인 방식 문제
- **이메일로 로그인한 경우**: 이메일 로그인은 GitHub 토큰을 제공하지 않습니다.
- **GitHub로 로그인했지만 토큰이 없는 경우**: OAuth 콜백 처리 중 문제가 발생했을 수 있습니다.

### 2. 로그인 스위칭 문제
- **다른 GitHub 계정으로 전환할 때**: 기존 세션을 로그아웃하고 새로 로그인하는 과정에서 토큰이 제대로 저장되지 않을 수 있습니다.
- **Supabase가 토큰을 저장하는 데 시간이 걸릴 수 있습니다.**

## 해결 방법

### 방법 1: 완전히 로그아웃 후 재로그인
1. 대시보드에서 **로그아웃** 버튼 클릭
2. 완전히 로그아웃된 후, **GitHub로 다시 로그인**
3. OAuth 콜백 처리 중 잠시 기다리기 (1-2초)

### 방법 2: 브라우저 캐시 및 로컬 스토리지 클리어
1. 개발자 도구 (F12) 열기
2. **Application** 탭 선택
3. **Local Storage** > 현재 도메인 선택
4. 모든 항목 삭제
5. **Cookies**도 모두 삭제
6. 페이지 새로고침 후 GitHub로 재로그인

### 방법 3: 세션 갱신
일부 경우에는 자동으로 세션을 갱신하여 토큰을 복구할 수 있습니다:
- Deployments 페이지에서 자동으로 시도합니다
- Redeploy 시도 시 자동으로 시도합니다
- 만약 갱신에 실패하면 로그아웃 후 재로그인하세요

## 개선된 기능

### AuthCallback 개선
OAuth 콜백 처리 시 다음을 수행합니다:

1. **토큰 검증**: GitHub 로그인인 경우 `provider_token`이 세션에 있는지 확인
2. **자동 갱신**: 토큰이 없으면 세션을 자동으로 갱신 시도
3. **추가 대기**: Supabase가 토큰을 저장하는 데 시간이 걸릴 수 있으므로 2초 추가 대기
4. **에러 안내**: 토큰을 찾을 수 없으면 명확한 에러 메시지와 함께 로그인 페이지로 안내

### 디버깅 로그
콘솔에서 다음 로그를 확인할 수 있습니다:

- `✅ GitHub provider_token found in session`: 토큰이 정상적으로 있습니다
- `⚠️ GitHub provider_token not found in session. Attempting to refresh...`: 토큰이 없어 갱신 시도 중
- `✅ GitHub provider_token retrieved after refresh`: 갱신 후 토큰을 찾았습니다
- `❌ Session refresh failed`: 세션 갱신 실패 (재로그인 필요)

## 예방 방법

### 로그인 스위칭 시 주의사항
1. **완전히 로그아웃**: 다른 GitHub 계정으로 전환하기 전에 완전히 로그아웃하세요
2. **새 탭에서 테스트**: 로그인 전환 시 새 탭에서 테스트해보세요
3. **콘솔 확인**: 개발자 도구 콘솔에서 토큰 관련 로그를 확인하세요

### Supabase 설정 확인
Supabase Dashboard에서 다음을 확인하세요:

1. **Authentication** > **Providers** > **GitHub**
   - GitHub OAuth App이 제대로 설정되어 있는지
   - Client ID와 Client Secret이 올바른지
   - Redirect URL이 올바르게 설정되어 있는지

2. **Authentication** > **URL Configuration**
   - Site URL과 Redirect URLs가 올바르게 설정되어 있는지

## 기술적 세부사항

### 토큰 저장 위치
- GitHub 로그인 시 `session.provider_token`에 저장됩니다
- 이 토큰은 Supabase가 GitHub OAuth 콜백에서 받아 자동으로 세션에 저장합니다
- 로그인 스위칭 시 기존 세션을 로그아웃하고 새 세션을 생성하는 과정에서 토큰이 누락될 수 있습니다

### 세션 갱신 메커니즘
- `supabase.auth.refreshSession()`을 호출하여 세션을 갱신할 수 있습니다
- 그러나 토큰이 처음부터 세션에 없으면 갱신으로도 복구할 수 없습니다
- 이 경우 재로그인이 필요합니다

## 문제가 계속되면

1. **Supabase 지원팀에 문의**: OAuth 설정이나 세션 관리에 문제가 있을 수 있습니다
2. **GitHub OAuth App 재설정**: GitHub에서 OAuth App을 삭제하고 새로 생성
3. **Supabase 프로젝트 재생성**: 마지막 수단으로 Supabase 프로젝트를 새로 생성

## 관련 문서

- [GitHub OAuth Setup Guide](./GITHUB_OAUTH_SETUP.md)
- [Login/Logout Improvements](./LOGIN_LOGOUT_IMPROVEMENTS.md)

