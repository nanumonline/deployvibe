# GitHub OAuth Scopes 설정 가이드

이 가이드는 GitHub OAuth에서 `scopes: "repo"`를 설정하는 방법과 그 이유를 설명합니다.

## 📋 Scopes란?

GitHub OAuth의 **Scopes**는 애플리케이션이 사용자의 GitHub 계정에 접근할 수 있는 권한 범위를 정의합니다.

## 🔑 "repo" Scope의 중요성

### "repo" Scope가 필요한 이유

1. **Private 리포지토리 접근**
   - `scopes: "repo"`가 없으면 Public 리포지토리만 접근 가능
   - Private 리포지토리에 접근하려면 반드시 필요

2. **리포지토리 메타데이터 읽기**
   - 리포지토리 정보, 파일 구조, 설정 파일 등 읽기

3. **배포 자동화**
   - CI/CD 설정 파일 생성
   - GitHub Actions 워크플로우 생성

### "repo" Scope가 포함하는 권한

- ✅ Public 및 Private 리포지토리 읽기
- ✅ 리포지토리 메타데이터 읽기
- ✅ 파일 내용 읽기
- ✅ 리포지토리 설정 읽기

⚠️ **주의**: `repo` scope는 **모든 리포지토리에 대한 읽기/쓰기 권한**을 요청합니다. 사용자가 권한을 승인해야 합니다.

## 💻 코드에서 Scopes 설정 방법

현재 프로젝트에서는 이미 `scopes: "repo"`가 설정되어 있습니다:

### 1. 로그인 페이지 (`src/pages/Login.tsx`)

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: "github",
  options: {
    redirectTo: redirectUrl,
    scopes: "repo", // ✅ Private repo 접근을 위해 필수
  },
});
```

### 2. 랜딩 페이지 (`src/pages/Landing.tsx`)

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: "github",
  options: {
    redirectTo,
    scopes: "repo", // ✅ Important: Request access to private repos
  },
});
```

### 3. 회원가입 페이지 (`src/pages/SignUp.tsx`)

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: "github",
  options: {
    redirectTo: redirectUrl,
    scopes: "repo", // ✅ Private repo 접근을 위해 필수
  },
});
```

## 🔍 Scopes 확인 방법

### 사용자 관점

1. GitHub 로그인 시 권한 승인 화면에서 확인 가능
2. "DeployVibe"가 다음 권한을 요청한다고 표시됨:
   - ✅ **Repositories** (전체 리포지토리 접근)

### 개발자 관점

1. GitHub에서 승인된 애플리케이션 확인:
   - [GitHub Settings > Applications > Authorized OAuth Apps](https://github.com/settings/applications)
   - "DeployVibe" 앱 클릭
   - "Granted" 섹션에서 권한 확인

## ⚙️ 다른 Scopes 옵션

필요에 따라 다른 scopes를 추가할 수 있습니다:

### 기본 Scopes (Public 리포지토리만)

```typescript
scopes: "read:user" // 사용자 정보만 읽기
```

### Public 리포지토리 읽기

```typescript
scopes: "public_repo" // Public 리포지토리만 읽기/쓰기
```

### Private 리포지토리 포함 (현재 설정)

```typescript
scopes: "repo" // 모든 리포지토리 읽기/쓰기
```

### 여러 Scopes 조합

```typescript
scopes: "repo user:email" // 리포지토리 + 이메일 접근
```

## 🛡️ 보안 고려사항

### 1. 최소 권한 원칙

- 필요한 최소한의 권한만 요청
- 현재는 `repo` scope가 필요하므로 적절함

### 2. 사용자 교육

- 로그인 시 사용자에게 어떤 권한을 요청하는지 명확히 설명
- 왜 이 권한이 필요한지 설명 (Private 리포지토리 배포 등)

### 3. 토큰 관리

- `provider_token`은 Supabase 세션에 안전하게 저장됨
- 토큰은 만료되면 자동으로 갱신됨

## 🔄 Scopes 변경 시 주의사항

### 기존 사용자

- Scopes를 변경하면 기존 사용자는 다시 권한을 승인해야 할 수 있음
- 사용자에게 재인증을 요청해야 할 수 있음

### 테스트

- Scopes 변경 후 반드시 테스트:
  1. 로그아웃
  2. 다시 로그인
  3. Private 리포지토리 접근 테스트

## 📝 현재 프로젝트의 Scopes 설정 요약

✅ **현재 설정**: `scopes: "repo"`

**이유**:
- Private 리포지토리 배포 지원
- 리포지토리 메타데이터 및 파일 구조 분석
- GitHub Actions 워크플로우 생성

**위치**:
- `src/pages/Login.tsx` (line 43)
- `src/pages/Landing.tsx` (line 62, 88)
- `src/pages/SignUp.tsx` (line 43)

## ✅ 확인 체크리스트

- [ ] 모든 OAuth 호출에 `scopes: "repo"` 설정되어 있는지 확인
- [ ] GitHub OAuth 앱이 올바르게 설정되었는지 확인
- [ ] Supabase에서 GitHub provider가 활성화되었는지 확인
- [ ] Private 리포지토리 접근 테스트 완료

## 🎯 다음 단계

1. Supabase에서 GitHub provider 활성화 (GITHUB_OAUTH_SETUP.md 참조)
2. GitHub OAuth 앱 생성 및 설정
3. 로그인 테스트
4. Private 리포지토리 접근 테스트

---

**참고**: Scopes에 대한 자세한 정보는 [GitHub OAuth Scopes 문서](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps)를 참조하세요.

