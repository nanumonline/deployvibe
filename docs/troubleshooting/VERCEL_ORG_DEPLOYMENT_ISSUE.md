# Vercel GitHub 조직 연동 문제 해결 가이드

## ❌ 발생한 문제

GitHub 레포지토리를 개인 계정에서 **조직(Organization)**으로 변경한 후 Vercel에서 재배포가 안 되는 문제

**증상:**
- GitHub Actions는 실행되지만 Vercel 배포가 실패
- Vercel 대시보드에서 배포가 트리거되지 않음
- "Project not found" 또는 "Access denied" 에러

---

## 🔍 원인 분석

GitHub 레포지토리를 조직으로 변경하면:

1. **Vercel 프로젝트 연결 문제**: Vercel 프로젝트가 개인 계정 레포지토리에 연결되어 있을 수 있음
2. **Vercel Token 권한 문제**: Vercel Token이 조직 레포지토리에 접근할 수 없을 수 있음
3. **GitHub Actions 권한 문제**: GitHub Actions가 조직 레포지토리에서 실행될 때 권한이 다를 수 있음

---

## ✅ 해결 방법

### 1단계: Vercel 프로젝트 재연결

**Vercel 대시보드에서 프로젝트를 조직 레포지토리와 재연결:**

1. [Vercel 대시보드](https://vercel.com/dashboard) 접속
2. 프로젝트 선택
3. **Settings** 탭 클릭
4. **Git** 섹션 확인
5. **Disconnect** 버튼 클릭 (기존 연결 해제)
6. **Connect Git Repository** 버튼 클릭
7. **GitHub** 선택
8. 조직(`nanumlab`) 선택
9. 레포지토리(`vibe-deploy-console`) 선택
10. **Import** 또는 **Connect** 클릭

> 💡 **팁**: 조직 레포지토리를 보려면 Vercel 계정이 해당 조직에 연결되어 있어야 합니다.

---

### 2단계: Vercel Token 권한 확인

**Vercel Token이 조직 레포지토리에 접근할 수 있는지 확인:**

1. [Vercel Account Tokens](https://vercel.com/account/tokens) 접속
2. 사용 중인 Token 확인
3. Token이 **Full Access**인지 확인
4. 조직 레포지토리에 접근할 수 있는지 확인

**문제가 있다면:**

1. 새 Token 생성:
   - **Create Token** 클릭
   - **Token Name**: 예) `DeployVibe Organization Token`
   - **Scope**: **Full Access** 선택
   - **Expiration**: **No expiration** (CI/CD용)
   - **Create** 클릭
   - Token 복사 (한 번만 표시됨)

2. GitHub Secrets 업데이트:
   - GitHub 레포지토리 → **Settings** → **Secrets and variables** → **Actions**
   - `VERCEL_TOKEN` 찾기
   - **Update** 클릭
   - 새 Token 값 입력
   - **Update secret** 클릭

---

### 3단계: GitHub Actions 워크플로우 확인

**조직 레포지토리에서 GitHub Actions 권한 확인:**

1. GitHub 레포지토리 → **Settings**
2. **Actions** → **General** 클릭
3. **Workflow permissions** 섹션 확인:
   - **Read and write permissions** 선택되어 있는지 확인
   - **Allow GitHub Actions to create and approve pull requests** 체크 (필요시)

4. **Actions** → **Runners** 확인:
   - GitHub-hosted runners가 활성화되어 있는지 확인

---

### 4단계: Vercel CLI로 프로젝트 재링크

**로컬에서 Vercel 프로젝트를 재링크:**

```bash
# Vercel CLI 설치 (없는 경우)
npm install -g vercel@latest

# Vercel 로그인
vercel login

# 프로젝트 디렉토리로 이동
cd /Users/june/Documents/GitHub/vibe-deploy-console

# 기존 링크 제거 (선택사항)
rm -rf .vercel

# 프로젝트 재링크
vercel link
```

**링크 과정:**
1. **Set up and deploy?** → `No` (이미 배포 중이므로)
2. **Which scope?** → 조직(`nanumlab`) 선택
3. **Link to existing project?** → `Yes`
4. **What's your project's name?** → 기존 프로젝트 이름 입력
5. **In which directory is your code located?** → `./` (현재 디렉토리)

---

### 5단계: GitHub Actions 워크플로우 수동 실행

**GitHub Actions를 수동으로 실행하여 테스트:**

1. GitHub 레포지토리 → **Actions** 탭
2. "DeployVibe - Vercel Vite Build" 워크플로우 선택
3. **Run workflow** 버튼 클릭
4. **Branch**: `main` 선택
5. **Run workflow** 클릭
6. 실행 로그 확인:
   - `vercel link` 단계 성공 여부
   - `vercel pull` 단계 성공 여부
   - `vercel build` 단계 성공 여부
   - `vercel deploy` 단계 성공 여부

---

## 🔧 문제별 해결 방법

### 문제 1: "Project not found" 에러

**원인**: Vercel 프로젝트가 조직 레포지토리와 연결되지 않음

**해결:**
1. Vercel 대시보드에서 프로젝트 Git 연결 확인
2. 조직 레포지토리와 재연결
3. 또는 Vercel CLI로 재링크

### 문제 2: "Access denied" 에러

**원인**: Vercel Token이 조직 레포지토리에 접근할 수 없음

**해결:**
1. Vercel Token이 Full Access인지 확인
2. 새 Token 생성하여 GitHub Secrets 업데이트
3. GitHub Actions 재실행

### 문제 3: GitHub Actions가 실행되지 않음

**원인**: 조직 레포지토리에서 Actions가 비활성화됨

**해결:**
1. 레포지토리 Settings → Actions → General
2. Actions 활성화 확인
3. Workflow permissions 설정 확인

### 문제 4: Vercel 배포가 트리거되지 않음

**원인**: Vercel 프로젝트가 GitHub와 제대로 연동되지 않음

**해결:**
1. Vercel 대시보드 → 프로젝트 → Settings → Git
2. GitHub 연동 상태 확인
3. 필요시 재연결

---

## 📋 체크리스트

조직 레포지토리 배포 문제 해결을 위한 체크리스트:

- [ ] Vercel 프로젝트가 조직 레포지토리와 연결됨
- [ ] Vercel Token이 Full Access 권한을 가짐
- [ ] GitHub Secrets에 올바른 VERCEL_TOKEN 설정됨
- [ ] GitHub Actions가 활성화되어 있음
- [ ] Workflow permissions가 "Read and write"로 설정됨
- [ ] Vercel CLI로 프로젝트가 제대로 링크됨
- [ ] GitHub Actions 워크플로우가 정상 실행됨
- [ ] Vercel 배포가 성공적으로 완료됨

---

## 🆘 여전히 문제가 있나요?

위 단계를 모두 확인했는데도 문제가 해결되지 않으면:

1. **Vercel 대시보드 확인:**
   - 프로젝트 → Settings → Git
   - GitHub 연동 상태 확인
   - 에러 메시지 확인

2. **GitHub Actions 로그 확인:**
   - 레포지토리 → Actions 탭
   - 최신 워크플로우 실행 로그 확인
   - 각 단계별 에러 메시지 확인

3. **Vercel 지원팀 문의:**
   - [Vercel Support](https://vercel.com/support)
   - 문제 상황과 에러 메시지 공유

---

## 💡 참고 사항

### 조직 레포지토리와 개인 레포지토리의 차이

| 항목 | 개인 레포지토리 | 조직 레포지토리 |
|------|----------------|----------------|
| Vercel 연결 | 개인 계정 | 조직 계정 또는 개인 계정 |
| Token 권한 | 개인 레포지토리 접근 | 조직 레포지토리 접근 필요 |
| GitHub Actions | 자동 활성화 | 조직 설정에 따라 다름 |
| 권한 관리 | 개인 설정 | 조직 관리자 설정 |

### Vercel 조직 연동

Vercel에서 조직 레포지토리를 사용하려면:

1. **Vercel 계정이 조직에 연결되어 있어야 함**
2. **Vercel 프로젝트가 조직 레포지토리와 연결되어 있어야 함**
3. **Vercel Token이 조직 레포지토리에 접근할 수 있어야 함**

---

## 📝 관련 문서

- [Vercel Token 설정 가이드](../integrations/VERCEL_TOKEN_SETUP_GUIDE.md)
- [GitHub Actions 배포 가이드](../../.github/workflows/deploy.yml)
- [Vercel 배포 가이드](../deployment/HOSTINGER_DEPLOYMENT_GUIDE.md)

