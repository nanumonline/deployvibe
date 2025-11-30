# 로그인/로그아웃 기능 개선

## 🎯 개선 목표

1. **로그아웃 후 다른 GitHub ID로 로그인** 가능하도록 개선
2. **다른 로그인 방식(이메일 등)으로 전환** 가능하도록 개선
3. **사용자 경험 향상**: 현재 로그인 상태 표시 및 계정 전환 안내

## ✅ 개선 사항

### 1. 로그아웃 기능 개선

**변경 전:**
- 로그아웃 후 홈 페이지로 이동
- 세션 정리가 불완전할 수 있음

**변경 후:**
- 로그아웃 후 **로그인 페이지로 직접 이동**
- 명확한 세션 정리

**위치**: `src/components/DashboardHeader.tsx`

```typescript
const handleLogout = async () => {
  try {
    // 완전히 로그아웃: 세션 정리
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error("Logout error:", error);
    }
    
    // 로그인 페이지로 이동 (다른 계정으로 전환 가능하도록)
    navigate("/login", { replace: true });
  } catch (err) {
    console.error("Logout failed:", err);
    navigate("/login", { replace: true });
  }
};
```

### 2. 로그인 페이지 개선

#### 2.1 현재 로그인 상태 표시

**새로운 기능:**
- 로그인 페이지에서 현재 로그인된 사용자 표시
- 다른 계정으로 전환 안내 메시지

**위치**: `src/pages/Login.tsx`

```typescript
// 현재 로그인된 사용자 확인
useEffect(() => {
  const checkUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setCurrentUser(user);
  };
  checkUser();
}, []);
```

#### 2.2 GitHub OAuth 계정 선택 옵션

**새로운 기능:**
- GitHub 로그인 시 기존 세션 먼저 정리
- GitHub OAuth에서 계정 선택 화면 표시

**개선 내용:**

```typescript
const handleGitHubLogin = async () => {
  setIsGitHubLoading(true);
  
  // 기존 세션이 있으면 먼저 로그아웃 (다른 계정으로 전환 가능하도록)
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    await supabase.auth.signOut();
  }
  
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: redirectUrl,
      scopes: "repo workflow",
      // GitHub에서 계정 선택 화면 표시 (다른 계정으로 전환 가능)
      queryParams: {
        prompt: "select_account", // GitHub OAuth에서 계정 선택 옵션
      },
    },
  });
  // ...
};
```

#### 2.3 UI 개선

**현재 로그인 상태 표시:**

```tsx
<CardDescription className="text-zinc-400">
  {currentUser
    ? `Currently logged in as ${currentUser.email || currentUser.user_metadata?.user_name || "User"}. You can switch to a different account.`
    : "Sign in to deploy your vibe to production."}
</CardDescription>
```

**계정 전환 안내:**

```tsx
{currentUser && (
  <div className="px-6 pb-4">
    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-xs text-yellow-500">
      <p className="font-medium mb-1">💡 Switch Account</p>
      <p>To use a different GitHub account or login method, click the button below to start fresh.</p>
    </div>
  </div>
)}
```

**버튼 텍스트 변경:**

```tsx
{currentUser ? "Switch GitHub Account" : "Continue with GitHub"}
```

## 🔄 사용 흐름

### 시나리오 1: 다른 GitHub 계정으로 전환

1. **로그인 상태 확인**
   - Dashboard에서 사용자 메뉴 클릭
   - "Log out" 선택

2. **로그인 페이지로 이동**
   - 자동으로 `/login` 페이지로 이동
   - 현재 로그인된 계정 표시

3. **GitHub 로그인 클릭**
   - "Switch GitHub Account" 버튼 클릭
   - 기존 세션 자동 정리
   - GitHub OAuth 페이지로 이동
   - 계정 선택 화면 표시

4. **새 계정 선택**
   - 다른 GitHub 계정 선택
   - 권한 승인

5. **로그인 완료**
   - 새로운 계정으로 로그인 완료
   - Dashboard로 이동

### 시나리오 2: GitHub → 이메일 로그인으로 전환

1. **로그아웃**
   - Dashboard에서 "Log out" 클릭

2. **로그인 페이지**
   - `/login` 페이지에서 현재 GitHub 계정 표시

3. **이메일 로그인**
   - "Or via email" 섹션에서 이메일 입력
   - Magic Link 전송

4. **이메일 확인**
   - 이메일에서 Magic Link 클릭
   - 이메일 계정으로 로그인 완료

### 시나리오 3: 이메일 → GitHub 로그인으로 전환

1. **로그아웃**
   - Dashboard에서 "Log out" 클릭

2. **로그인 페이지**
   - `/login` 페이지에서 현재 이메일 계정 표시

3. **GitHub 로그인**
   - "Switch GitHub Account" 버튼 클릭
   - GitHub OAuth로 이동

4. **로그인 완료**
   - GitHub 계정으로 로그인 완료

## 🔍 주요 변경 파일

1. **`src/components/DashboardHeader.tsx`**
   - 로그아웃 후 로그인 페이지로 이동

2. **`src/pages/Login.tsx`**
   - 현재 로그인 상태 확인
   - 계정 전환 안내 UI 추가
   - GitHub OAuth 계정 선택 옵션 추가

## ✨ 사용자 경험 개선

### Before
- 로그아웃 후 홈 페이지로 이동 → 다시 로그인 페이지 찾아야 함
- 다른 계정으로 전환 시 혼란스러움
- 현재 로그인 상태를 알 수 없음

### After
- 로그아웃 후 바로 로그인 페이지로 이동 ✅
- 현재 로그인된 계정 명확히 표시 ✅
- 다른 계정으로 전환 안내 메시지 ✅
- GitHub에서 계정 선택 화면 자동 표시 ✅

## 🧪 테스트 시나리오

1. **GitHub 계정 A로 로그인**
   - Dashboard 접근 확인
   - 로그아웃 클릭

2. **로그아웃 후 로그인 페이지 확인**
   - `/login` 페이지로 이동 확인
   - 계정 A 정보 표시 확인
   - "Switch GitHub Account" 버튼 표시 확인

3. **다른 GitHub 계정 B로 로그인**
   - "Switch GitHub Account" 클릭
   - GitHub 계정 선택 화면 표시 확인
   - 계정 B 선택
   - Dashboard에서 계정 B로 로그인 확인

4. **이메일 로그인으로 전환**
   - 로그아웃
   - 이메일 입력
   - Magic Link 확인
   - 이메일 계정으로 로그인 확인

## 📝 참고사항

### GitHub OAuth `prompt: "select_account"`

이 옵션은 GitHub OAuth에서 계정 선택 화면을 표시합니다:
- 여러 GitHub 계정을 사용하는 경우 유용
- 이미 로그인된 계정이 있어도 계정 선택 가능

### 세션 정리

로그아웃 시:
1. Supabase 세션 정리 (`signOut()`)
2. 로컬 스토리지의 인증 토큰 자동 제거 (Supabase가 처리)
3. 로그인 페이지로 이동

로그인 시:
1. 기존 세션이 있으면 먼저 정리
2. 새로운 OAuth 흐름 시작

## ✅ 완료된 작업

- [x] 로그아웃 후 로그인 페이지로 이동
- [x] 로그인 페이지에서 현재 로그인 상태 표시
- [x] 계정 전환 안내 메시지 추가
- [x] GitHub OAuth 계정 선택 옵션 추가
- [x] GitHub 로그인 시 기존 세션 정리

## 🚀 다음 단계 (선택사항)

추가 개선 가능한 사항:
- [ ] 로그인 히스토리 표시
- [ ] 여러 계정 관리 기능
- [ ] 계정 전환 시 데이터 마이그레이션 안내

