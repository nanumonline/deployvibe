# 성공적인 배포 가이드

## 📊 배포 상태 이해하기

대시보드에서 볼 수 있는 배포 상태:

| 상태 | 의미 | 아이콘 | 설명 |
|------|------|--------|------|
| **Deployed** (성공) | ✅ 성공 | 🟢 초록색 | 배포 완료, 사이트 접속 가능 |
| **Deploying** (진행 중) | ⏳ 진행 중 | 🟡 노란색 | 아직 배포 중, 실패 아님 |
| **Failed** (실패) | ❌ 실패 | 🔴 빨간색 | 배포 실패, 로그 확인 필요 |
| **Pending** (대기) | ⏸️ 대기 | ⚪ 회색 | 아직 시작 안 됨 |

**⚠️ 중요**: "Deploying" 상태는 **실패가 아닙니다!** 아직 진행 중입니다.

## ✅ 성공적인 배포가 되려면?

### 1. 필수 사전 준비

#### ✅ GitHub Secrets 설정
배포에 필요한 토큰이 GitHub Repository Secrets에 설정되어 있어야 합니다:

**Vercel 배포인 경우:**
1. GitHub 리포지토리 접속
2. **Settings** > **Secrets and variables** > **Actions** 클릭
3. **`VERCEL_TOKEN`** Secret이 있는지 확인
4. 없으면 추가:
   - **Name**: `VERCEL_TOKEN`
   - **Value**: Vercel Dashboard > Settings > Tokens에서 생성한 토큰

**Netlify 배포인 경우:**
- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID` (선택)

#### ✅ Vercel 프로젝트 링크 (Vercel 배포 시)
Vercel 프로젝트가 GitHub 리포지토리와 링크되어 있어야 합니다:
1. Vercel Dashboard 접속
2. 프로젝트가 GitHub 리포지토리와 연결되어 있는지 확인
3. 연결되어 있지 않으면 "Import Project"로 연결

#### ✅ GitHub Actions 워크플로우 파일
`.github/workflows/deploy.yml` 파일이 존재해야 합니다:
- 프로젝트 생성 시 자동으로 생성됨
- 없다면 프로젝트를 다시 생성하거나 수동으로 추가

### 2. 배포 프로세스

#### Step 1: 프로젝트 생성/재배포
```
1. 대시보드에서 "New Project" 클릭
   또는
   기존 프로젝트에서 "Redeploy" 클릭

2. Integration 선택 (Vercel/Netlify 등)

3. "Confirm & Deploy" 클릭
```

#### Step 2: GitHub Actions 실행
```
1. GitHub Actions 워크플로우가 자동으로 트리거됨
2. 상태가 "Deploying"으로 변경됨 (노란색)
3. GitHub에서 진행 상황 확인:
   - 리포지토리 > Actions 탭
   - 최신 워크플로우 실행 클릭
   - 로그 확인
```

#### Step 3: 배포 완료
```
1. GitHub Actions가 성공적으로 완료되면
2. 상태가 "Deployed"로 변경됨 (초록색)
3. 배포 URL이 자동으로 설정됨
4. "Visit Live Site" 버튼으로 접속 가능
```

## 🔍 배포 실패 원인 진단

### 1. "Failed" 상태가 계속 나타나는 경우

#### 원인 1: VERCEL_TOKEN이 없거나 잘못됨
**증상**: GitHub Actions 로그에 `Error: You defined "--token", but it's missing a value`

**해결**:
1. GitHub 리포지토리 > Settings > Secrets and variables > Actions
2. `VERCEL_TOKEN` 확인 또는 추가
3. Vercel 토큰 생성:
   - Vercel Dashboard > Settings > Tokens
   - "Create Token" 클릭
   - 이름 설정 후 생성
   - 생성된 토큰을 GitHub Secrets에 추가

#### 원인 2: 빌드 에러
**증상**: GitHub Actions 로그에 빌드 에러 메시지

**해결**:
1. GitHub Actions 로그 확인
2. 에러 메시지 확인
3. 일반적인 빌드 에러:
   - 의존성 설치 실패: `package.json` 확인
   - 빌드 스크립트 오류: `package.json`의 `build` 스크립트 확인
   - 파일 경로 오류: 빌드 설정 확인
4. 로컬에서 `npm run build` 테스트

#### 원인 3: Vercel 프로젝트가 링크되지 않음
**증상**: `vercel pull` 또는 `vercel deploy` 실패

**해결**:
1. Vercel Dashboard에서 프로젝트 확인
2. GitHub 리포지토리와 연결되어 있는지 확인
3. 연결되어 있지 않으면:
   - Vercel Dashboard > Add New Project
   - GitHub 리포지토리 선택
   - 프로젝트 연결

#### 원인 4: GitHub Actions 권한 문제
**증상**: `403 Forbidden` 또는 `Access denied` 에러

**해결**:
1. GitHub 리포지토리 > Settings > Actions > General
2. "Workflow permissions" 확인
3. "Read and write permissions" 선택
4. "Save" 클릭

### 2. "Deploying" 상태가 오래 지속되는 경우

**정상**: GitHub Actions 워크플로우는 보통 3-10분 소요됩니다.

**비정상**: 30분 이상 "Deploying" 상태가 지속되면:
1. GitHub Actions 로그 확인
2. 워크플로우가 중단되었는지 확인
3. 필요시 "Redeploy" 버튼으로 재시도

## 🚀 성공적인 배포를 위한 체크리스트

배포 전 확인 사항:

- [ ] GitHub Repository Secrets에 필요한 토큰 설정됨
  - [ ] Vercel: `VERCEL_TOKEN`
  - [ ] Netlify: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`
- [ ] Vercel 프로젝트가 GitHub 리포지토리와 연결됨 (Vercel 배포 시)
- [ ] `.github/workflows/deploy.yml` 파일이 존재함
- [ ] 프로젝트가 로컬에서 빌드됨 (`npm run build` 성공)
- [ ] GitHub Actions가 활성화됨 (Settings > Actions > Allow all actions)

## 📝 배포 상태 확인 방법

### 1. 대시보드에서 확인
- 프로젝트 카드의 상태 배지 확인
- "Deployed" = 성공 ✅
- "Deploying" = 진행 중 ⏳
- "Failed" = 실패 ❌

### 2. GitHub Actions에서 확인
1. GitHub 리포지토리 접속
2. **Actions** 탭 클릭
3. 최신 워크플로우 실행 확인
4. ✅ 녹색 체크마크 = 성공
5. ❌ 빨간색 X = 실패
6. 🟡 노란색 점 = 진행 중

### 3. 프로젝트 상세 페이지에서 확인
1. 프로젝트 카드 클릭
2. "Monitor" 탭에서 상세 상태 확인
3. GitHub Actions 로그 링크로 직접 확인 가능

## 🆘 배포 실패 시 해결 방법

### 방법 1: AI 에러 분석기 사용
1. 실패한 프로젝트 상세 페이지 접속
2. "Monitor" 탭에서 에러 메시지 확인
3. "Analyze Error with AI" 버튼 클릭
4. AI가 에러 원인과 해결 방법 제안

### 방법 2: GitHub Actions 로그 확인
1. 프로젝트 상세 페이지 > "Monitor" 탭
2. "View Logs" 버튼 클릭
3. GitHub Actions 로그에서 에러 확인
4. 에러 메시지에 따라 해결

### 방법 3: 재배포
1. 프로젝트 상세 페이지에서 "Redeploy" 버튼 클릭
2. 또는 GitHub Actions에서 수동으로 "Re-run jobs" 클릭

## 💡 팁

### 배포 속도 향상
- 빌드 시간 최적화: 불필요한 의존성 제거
- 빌드 캐시 활용: GitHub Actions 캐시 설정

### 자동 배포 설정
- `push` 이벤트로 자동 배포: 워크플로우에 이미 설정됨
- 특정 브랜치만 배포: `main`, `master` 브랜치

### 배포 URL 확인
- 성공적인 배포 후 `deployment_url` 자동 설정
- Vercel: `https://{project-name}.vercel.app`
- Netlify: `https://{project-name}.netlify.app`

## 📚 관련 문서

- [GitHub Token Troubleshooting](./GITHUB_TOKEN_TROUBLESHOOTING.md)
- [Vercel Token Error Fix](./VERCEL_TOKEN_ERROR_FIX.md)
- [Commit Deploy Fix](./COMMIT_DEPLOY_FIX.md)

