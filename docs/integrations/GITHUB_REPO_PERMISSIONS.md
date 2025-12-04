# GitHub 리포지토리 권한 추가 가이드

리포지토리에 쓰기 권한을 추가하는 방법을 단계별로 안내합니다.

## 📋 상황별 해결 방법

### 1️⃣ 개인 리포지토리 (Personal Repository)

#### 방법 A: 리포지토리 소유자가 직접 권한 부여

1. **리포지토리 접속**
   - 예: `https://github.com/your-username/your-repo` 접속
   - 리포지토리 소유자로 로그인

2. **Settings 이동**
   - 리포지토리 페이지에서 **Settings** 탭 클릭
   - 또는 직접: `https://github.com/your-username/your-repo/settings`

3. **Collaborators 설정**
   - 왼쪽 사이드바에서 **Collaborators and teams** 클릭
   - 또는 직접: `https://github.com/your-username/your-repo/settings/access`

4. **사용자 추가**
   - **Add people** 버튼 클릭
   - GitHub 사용자명 또는 이메일 입력
   - 권한 선택: **Write** (또는 **Admin**)
   - **Add [username] to this repository** 클릭

5. **초대 승인**
   - 추가된 사용자는 이메일로 초대를 받음
   - 초대 링크를 클릭하여 승인

---

### 2️⃣ 조직 리포지토리 (Organization Repository)

#### 방법 A: 조직 관리자가 권한 부여

1. **조직 Settings 접속**
   - https://github.com/organizations/nanumlab/settings 접속
   - 조직 관리자 권한 필요

2. **Members 설정**
   - 왼쪽 사이드바에서 **Members** 클릭
   - 또는: https://github.com/organizations/nanumlab/people

3. **멤버 권한 설정**
   - 멤버를 찾아 **Role** 변경
   - 또는 **Teams**에서 팀에 추가

4. **리포지토리 접근 권한**
   - **Teams** > 특정 팀 선택
   - **Repositories** 탭에서 리포지토리 추가
   - 권한 설정: **Write** 또는 **Admin**

---

### 3️⃣ GitHub OAuth 앱 권한 재인증

현재 OAuth 앱 권한이 부족할 수 있습니다.

#### 단계별 재인증:

1. **현재 권한 확인**
   - https://github.com/settings/applications 접속
   - **Authorized OAuth Apps** 탭
   - **deployvibe** 앱 찾기
   - 권한 확인:
     - ✅ **Full control of private repositories** (필수)
     - ✅ **Access user email addresses** (선택)

2. **권한 재인증**
   - DeployVibe 앱에서 로그아웃
   - 다시 로그인 시 GitHub 권한 승인 화면에서:
     - ✅ **"Full control of private repositories"** 체크 확인
     - ✅ **"Access user email addresses"** 체크 확인
   - **Authorize deployvibe** 클릭

3. **권한이 부족한 경우**
   - **Revoke access** 클릭하여 기존 권한 취소
   - DeployVibe에서 다시 로그인
   - 권한 승인 시 **모든 권한** 체크

---

### 4️⃣ Fork 후 사용 (권한이 없는 경우)

리포지토리 소유자에게 권한을 요청할 수 없는 경우:

1. **리포지토리 Fork**
   - 원본 리포지토리 접속 (예: `https://github.com/organization/repo-name`)
   - 우측 상단 **Fork** 버튼 클릭
   - 본인 계정으로 Fork 생성

2. **Fork된 리포지토리 사용**
   - Fork된 리포지토리 URL 사용
   - 예: `https://github.com/your-username/repo-name`
   - Fork된 리포지토리는 본인 소유이므로 자동으로 쓰기 권한 있음

3. **원본과 동기화**
   - 필요시 원본 리포지토리와 동기화 가능
   - Pull Request로 변경사항 제안 가능

---

## 🔍 권한 확인 방법

### 현재 권한 확인:

1. **리포지토리 접속**
   - 예: `https://github.com/your-username/your-repo`

2. **Settings 확인**
   - Settings 탭에 접근 가능한지 확인
   - 접근 불가 = 읽기 전용 권한
   - 접근 가능 = 쓰기 권한 있음

3. **파일 수정 테스트**
   - 리포지토리에서 파일 하나 수정 시도
   - "Commit changes" 버튼이 보이면 쓰기 권한 있음
   - "You don't have write access" 메시지 = 권한 없음

---

## ⚠️ 문제 해결

### 문제: "Repository not found or access denied"

**해결 방법:**
1. 리포지토리 소유자에게 쓰기 권한 요청
2. GitHub OAuth 앱 권한 재인증
3. Fork 후 사용

### 문제: "You don't have write access"

**해결 방법:**
1. 리포지토리 Settings > Collaborators에서 권한 확인
2. 조직 리포지토리인 경우 조직 관리자에게 문의
3. GitHub OAuth 앱에서 권한 재인증

### 문제: OAuth 앱 권한이 부족함

**해결 방법:**
1. https://github.com/settings/applications 접속
2. **deployvibe** 앱 찾기
3. **Revoke access** 클릭
4. DeployVibe에서 다시 로그인
5. 권한 승인 시 **모든 권한** 체크

---

## 📝 체크리스트

리포지토리 권한 문제 해결을 위한 체크리스트:

- [ ] 리포지토리 소유자에게 쓰기 권한 요청
- [ ] GitHub OAuth 앱 권한 확인 (Full control of private repositories)
- [ ] 리포지토리 Settings 접근 가능 여부 확인
- [ ] 파일 수정 테스트 (쓰기 권한 확인)
- [ ] 필요시 리포지토리 Fork
- [ ] GitHub 토큰 재인증

---

## 🔗 유용한 링크

- **리포지토리 Settings**: `https://github.com/your-username/your-repo/settings`
- **Collaborators 설정**: `https://github.com/your-username/your-repo/settings/access`
- **OAuth Apps 설정**: https://github.com/settings/applications
- **조직 설정** (조직 리포지토리인 경우): https://github.com/organizations/nanumlab/settings

---

## 💡 팁

1. **조직 리포지토리**: 조직 관리자에게 권한 요청이 필요할 수 있습니다.
2. **Private 리포지토리**: OAuth 앱에 "Full control of private repositories" 권한이 필수입니다.
3. **Fork 사용**: 빠른 해결책으로 Fork를 사용할 수 있습니다.
4. **권한 재인증**: 권한 문제가 지속되면 OAuth 앱 권한을 취소하고 재인증하세요.

