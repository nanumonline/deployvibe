# Vercel Token 설정 및 프로젝트 연결 가이드

## 📋 문제 상황

Vercel Token을 Full Access로 등록했는데, 등록한 프로젝트명이 Vercel 대시보드에 나타나지 않는 경우의 해결 방법입니다.

## 🔍 원인 분석

Vercel Token만 등록했다고 해서 GitHub 레포지토리가 자동으로 Vercel 프로젝트가 되지는 않습니다. 
다음 중 하나의 작업이 필요합니다:

1. **Vercel CLI로 프로젝트 링크**: GitHub 레포지토리를 Vercel 프로젝트와 연결
2. **Vercel 대시보드에서 수동 연결**: GitHub 연동 후 Import Project
3. **GitHub Actions로 자동 배포**: DeployVibe가 자동으로 처리

## ✅ 해결 방법

### 방법 1: Vercel CLI로 프로젝트 링크 (권장)

가장 간단하고 확실한 방법입니다.

#### 1단계: Vercel CLI 설치

```bash
npm install -g vercel
```

또는

```bash
npm install -g vercel@latest
```

#### 2단계: Vercel에 로그인

```bash
vercel login
```

브라우저가 열리면 Vercel 계정으로 로그인합니다.

#### 3단계: GitHub 레포지토리로 이동

```bash
cd /path/to/your/github/repo
```

예:
```bash
cd ~/Documents/GitHub/your-repo-name
```

#### 4단계: Vercel 프로젝트 링크

```bash
vercel link
```

다음 질문들이 나타납니다:

1. **Set up and deploy?** → `No` (이미 DeployVibe가 배포를 관리하므로)
2. **Which scope?** → 본인의 Vercel 계정 선택
3. **Link to existing project?** → `No` (새 프로젝트 생성)
4. **What's your project's name?** → 원하는 프로젝트명 입력
5. **In which directory is your code located?** → `./` (현재 디렉토리)

또는 한 번에:

```bash
vercel link --yes
```

이 명령어는 기본값으로 프로젝트를 생성합니다.

#### 5단계: 환경 변수 설정 확인

```bash
vercel env pull .env.local
```

이 명령어는 Vercel에 설정된 환경 변수를 로컬로 가져옵니다.

#### 6단계: DeployVibe에서 프로젝트 생성

이제 DeployVibe Wizard에서 프로젝트를 생성하면:
- Vercel 프로젝트가 이미 링크되어 있으므로 배포가 자동으로 진행됩니다.
- Vercel 대시보드에서 프로젝트를 확인할 수 있습니다.

---

### 방법 2: Vercel 대시보드에서 수동 Import

#### 1단계: Vercel 대시보드 접속

https://vercel.com/dashboard

#### 2단계: 새 프로젝트 Import

1. **"Add New..."** 버튼 클릭
2. **"Project"** 선택
3. GitHub 레포지토리 목록에서 원하는 레포지토리 선택
4. **"Import"** 클릭

#### 3단계: 프로젝트 설정

- **Project Name**: 원하는 이름 설정
- **Framework Preset**: 자동 감지됨 (또는 수동 선택)
- **Root Directory**: `./` (기본값)
- **Build Command**: 자동 감지됨
- **Output Directory**: 자동 감지됨

#### 4단계: Environment Variables 설정

필요한 환경 변수를 추가합니다:
- `NEXT_PUBLIC_*` 변수들
- 기타 필요한 변수들

#### 5단계: Deploy

- **"Deploy"** 버튼 클릭
- 첫 배포가 시작됩니다.

이제 Vercel 대시보드에서 프로젝트를 확인할 수 있습니다.

---

### 방법 3: DeployVibe가 자동으로 처리 (현재 방식)

DeployVibe는 GitHub Actions를 통해 자동으로 배포합니다. 
하지만 **Vercel 프로젝트가 먼저 링크되어 있어야** 합니다.

#### 현재 동작 방식:

1. **GitHub Actions 워크플로우 실행**
   - `.github/workflows/deploy.yml` 파일 생성
   - `vercel deploy --prod` 명령어 실행

2. **Vercel CLI 명령어들**
   ```bash
   vercel pull --yes --environment=production
   vercel build --prod
   vercel deploy --prebuilt --prod
   ```

3. **자동 프로젝트 생성**
   - Vercel CLI는 레포지토리를 자동으로 감지하고
   - 처음 배포 시 새 프로젝트를 생성할 수 있습니다.

#### 문제 발생 시:

**"Project not found" 또는 "Project not linked"** 에러가 발생하면:

1. **방법 1 또는 방법 2로 프로젝트를 먼저 링크**
2. 그 다음 DeployVibe에서 배포 진행

---

## 🔐 Vercel Token 생성 방법 (참고)

### 1단계: Vercel 대시보드 접속

https://vercel.com/account/tokens

### 2단계: 새 Token 생성

1. **"Create Token"** 버튼 클릭
2. **Token Name**: 예) `DeployVibe` 또는 `CI/CD Token`
3. **Scope**: 
   - ✅ **Full Access** (권장) - 모든 프로젝트에 접근 가능
   - 또는 특정 스코프 선택 (고급 사용자)
4. **Expiration**: 
   - ✅ **No expiration** (CI/CD용 권장)
   - 또는 특정 기간 선택

### 3단계: Token 복사

⚠️ **중요**: Token은 **한 번만** 표시됩니다. 즉시 복사하세요!

### 4단계: DeployVibe에 등록

1. DeployVibe 대시보드 → **Settings** → **Integrations**
2. **Add Provider** 클릭
3. **Provider**: Vercel 선택
4. **Alias**: 예) `Personal Vercel`
5. **API Token**: 복사한 Token 붙여넣기
6. **Save** 클릭

---

## 🎯 권장 워크플로우

### 첫 번째 프로젝트:

1. ✅ **Vercel CLI로 프로젝트 링크** (방법 1)
   - 가장 확실하고 빠름
   - Vercel 프로젝트가 즉시 생성됨

2. ✅ **DeployVibe에서 프로젝트 생성**
   - Wizard에서 레포지토리 입력
   - Integration으로 Vercel 선택
   - 배포 진행

### 이후 프로젝트:

1. ✅ **DeployVibe에서 바로 생성**
   - Vercel 프로젝트가 자동으로 생성될 수 있음
   - 문제 발생 시 방법 1로 링크 후 재시도

---

## 🔍 문제 해결 체크리스트

프로젝트가 Vercel에 나타나지 않을 때 확인할 사항:

- [ ] Vercel Token이 올바르게 생성되었나요?
- [ ] Token Scope가 Full Access인가요?
- [ ] GitHub 레포지토리가 Vercel에 링크되었나요?
- [ ] Vercel CLI로 프로젝트를 링크했나요?
- [ ] GitHub Actions 워크플로우가 실행되었나요?
- [ ] Vercel 대시보드에서 다른 프로젝트는 보이나요?

---

## 📝 추가 참고사항

### Vercel Organization vs Personal Account

- **Personal Account**: 본인 계정
- **Organization**: 팀 계정
- Token은 생성한 계정의 프로젝트만 볼 수 있습니다.
- Organization의 프로젝트를 보려면 Organization Token이 필요합니다.

### Vercel 프로젝트 이름 vs GitHub 레포지토리 이름

- 둘은 **다를 수** 있습니다.
- Vercel 프로젝트 이름은 Vercel 대시보드에서 변경 가능합니다.
- GitHub 레포지토리 이름은 GitHub에서 관리합니다.

### 여러 Vercel 계정 사용하기

- DeployVibe Integration에 여러 Vercel Token을 등록할 수 있습니다.
- 각 Token에 Alias를 붙여 구분합니다:
  - `Personal Vercel`
  - `Company Vercel`
  - 등등

---

## 💡 팁

1. **처음에는 Vercel CLI 사용 권장**
   - 프로젝트 링크가 확실함
   - 환경 변수도 쉽게 가져올 수 있음

2. **Token은 안전하게 보관**
   - DeployVibe에 등록하면 암호화되어 저장됨
   - GitHub Secrets에도 자동 등록됨

3. **문제 발생 시 Vercel CLI로 확인**
   ```bash
   vercel ls  # 프로젝트 목록 확인
   vercel inspect  # 현재 프로젝트 정보 확인
   ```

---

## 🆘 여전히 문제가 있나요?

1. **Vercel 대시보드 직접 확인**
   - https://vercel.com/dashboard
   - 프로젝트가 있는지 확인

2. **GitHub Actions 로그 확인**
   - 레포지토리 → Actions 탭
   - 최근 워크플로우 실행 로그 확인

3. **Vercel CLI로 디버깅**
   ```bash
   vercel --version  # Vercel CLI 버전 확인
   vercel whoami     # 현재 로그인한 계정 확인
   vercel ls         # 프로젝트 목록 확인
   ```

4. **DeployVibe 로그 확인**
   - 브라우저 개발자 도구 콘솔
   - 네트워크 탭에서 API 응답 확인

