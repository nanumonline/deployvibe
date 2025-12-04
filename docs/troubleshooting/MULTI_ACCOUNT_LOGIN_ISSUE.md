# 다른 GitHub 계정으로 로그인 시 문제 해결 가이드

## ❓ 질문

프론트엔드 개발한 GitHub 로그인은 `nanumlab` 조직 계정인데, 다른 GitHub ID(`june1004`)로 로그인할 때 문제가 발생하는지?

## ✅ 답변

**네, 문제가 발생할 수 있습니다.** 하지만 해결 방법이 있습니다.

---

## 🔍 문제 시나리오

### 상황 1: nanumlab 조직 레포지토리에 접근 권한이 없는 경우

**예시:**
- 레포지토리: `nanumlab/vibe-deploy-console`
- 로그인 계정: `june1004` (개인 계정)
- 문제: `june1004`가 `nanumlab` 조직의 레포지토리에 접근 권한이 없음

**발생하는 문제:**
1. ✅ GitHub 로그인은 성공 (Supabase 인증은 정상)
2. ❌ 프로젝트 생성 시 에러 발생:
   - `403 Forbidden`: 접근 권한 없음
   - `404 Not Found`: 레포지토리를 찾을 수 없음
   - `You don't have write access to this repository`

### 상황 2: 자신의 레포지토리를 사용하는 경우

**예시:**
- 레포지토리: `june1004/my-project` (자신의 레포지토리)
- 로그인 계정: `june1004`
- 결과: ✅ 정상 작동 (자신의 레포지토리이므로 권한 있음)

---

## ✅ 해결 방법

### 방법 1: nanumlab 조직에 Collaborator로 추가 (권장)

**조직 레포지토리에 접근하려면:**

1. **nanumlab 조직 관리자에게 요청:**
   - `june1004` 계정을 `nanumlab` 조직의 Collaborator로 추가 요청
   - 또는 조직 멤버로 초대 요청

2. **조직 관리자가 설정:**
   - [GitHub 조직 설정](https://github.com/organizations/nanumlab/settings) 접속
   - **People** 탭 → **Invite member** 클릭
   - `june1004` 계정 초대
   - 또는 특정 레포지토리에 Collaborator로 추가:
     - 레포지토리 → **Settings** → **Collaborators** → **Add people**

3. **초대 수락:**
   - `june1004` 계정으로 GitHub 접속
   - 초대 이메일 확인 또는 GitHub 알림 확인
   - 초대 수락

4. **권한 확인:**
   - `june1004`로 로그인한 상태에서
   - `https://github.com/nanumlab/vibe-deploy-console` 접속 가능한지 확인
   - 레포지토리 Settings에 접근 가능한지 확인

### 방법 2: 자신의 레포지토리 사용

**조직 레포지토리가 아닌 자신의 레포지토리를 사용:**

1. **자신의 GitHub 계정으로 레포지토리 생성:**
   - `june1004/my-project` 같은 레포지토리 생성
   - 또는 기존 레포지토리 사용

2. **DeployVibe에서 배포:**
   - 레포지토리 URL 입력: `https://github.com/june1004/my-project`
   - 정상 작동 (자신의 레포지토리이므로 권한 있음)

### 방법 3: 조직 레포지토리를 Fork하여 사용

**조직 레포지토리를 Fork하여 자신의 계정으로 사용:**

1. **Fork 생성:**
   - `https://github.com/nanumlab/vibe-deploy-console` 접속
   - **Fork** 버튼 클릭
   - `june1004/vibe-deploy-console`로 Fork 생성

2. **DeployVibe에서 배포:**
   - 레포지토리 URL 입력: `https://github.com/june1004/vibe-deploy-console`
   - 정상 작동 (Fork한 레포지토리는 자신의 것이므로 권한 있음)

---

## 🔍 권한 확인 방법

### 현재 로그인한 계정 확인

1. DeployVibe 대시보드 접속
2. 우측 상단 사용자 메뉴 클릭
3. 사용자 정보 확인:
   - GitHub 사용자명 표시
   - 이메일 주소 표시

### 레포지토리 접근 권한 확인

1. **브라우저에서 직접 확인:**
   - `https://github.com/nanumlab/vibe-deploy-console` 접속
   - 접근 가능하면 권한 있음
   - 404 에러면 권한 없음

2. **GitHub API로 확인:**
   - 브라우저 개발자 도구 콘솔에서:
   ```javascript
   // 현재 로그인한 사용자 확인
   fetch('https://api.github.com/user', {
     headers: {
       'Authorization': 'token YOUR_GITHUB_TOKEN'
     }
   }).then(r => r.json()).then(console.log);
   ```

---

## 📋 코드에서의 권한 체크

애플리케이션은 프로젝트 생성 시 다음을 확인합니다:

```typescript
// src/utils/github/project.ts

// 1. 현재 로그인한 사용자 확인
const { data: currentUser } = await octokit.users.getAuthenticated();
const currentUsername = currentUser.login;

// 2. 레포지토리 소유자 확인
const isOwner = repoInfo.owner.login === currentUsername || 
               repoInfo.owner.login.toLowerCase() === currentUsername.toLowerCase();

// 3. 소유자가 아닌 경우 권한 확인
if (!isOwner && repoInfo.permissions && !repoInfo.permissions.push) {
  throw new Error(
    `You don't have write access to this repository.\n` +
    `Please ensure you have push/write permissions for: ${params.repo.owner}/${params.repo.name}`
  );
}
```

**의미:**
- 레포지토리 소유자면 자동으로 권한 있음
- 소유자가 아니면 `push` 권한이 있어야 함
- 권한이 없으면 에러 발생

---

## 🎯 권장 사항

### 조직 레포지토리를 여러 계정에서 사용하려면

1. **조직 멤버로 추가** (가장 간단)
   - 조직 관리자가 `june1004`를 조직 멤버로 초대
   - 모든 조직 레포지토리에 접근 가능

2. **특정 레포지토리에 Collaborator로 추가**
   - `vibe-deploy-console` 레포지토리에만 `june1004` 추가
   - 해당 레포지토리만 접근 가능

3. **자신의 레포지토리 사용**
   - 조직 레포지토리가 아닌 자신의 레포지토리 사용
   - 가장 자유롭게 사용 가능

---

## 🔧 문제 발생 시 확인 사항

### 에러 메시지별 해결 방법

**"Repository not found or access denied" (404)**
- 레포지토리에 접근 권한이 없음
- 해결: 조직 멤버로 추가 또는 Collaborator로 추가

**"Access denied. Please check repository permissions." (403)**
- 레포지토리는 보이지만 쓰기 권한이 없음
- 해결: 레포지토리 Settings → Collaborators에서 권한 확인

**"You don't have write access to this repository"**
- 명시적인 권한 부족
- 해결: 레포지토리 소유자 또는 관리자에게 쓰기 권한 요청

---

## 📝 요약

| 상황 | 로그인 계정 | 레포지토리 | 결과 |
|------|------------|-----------|------|
| ✅ 정상 | `june1004` | `june1004/my-project` | 정상 작동 |
| ✅ 정상 | `june1004` | `nanumlab/vibe-deploy-console` (Collaborator) | 정상 작동 |
| ❌ 문제 | `june1004` | `nanumlab/vibe-deploy-console` (권한 없음) | 403/404 에러 |

**결론:**
- 자신의 레포지토리는 문제없이 사용 가능
- 조직 레포지토리는 권한이 있어야 사용 가능
- 권한이 없으면 Collaborator로 추가하거나 자신의 레포지토리 사용

---

## 🆘 추가 도움이 필요하신가요?

문제가 계속되면:
1. 브라우저 콘솔에서 정확한 에러 메시지 확인
2. GitHub 레포지토리 Settings에서 권한 확인
3. 조직 관리자에게 Collaborator 추가 요청

