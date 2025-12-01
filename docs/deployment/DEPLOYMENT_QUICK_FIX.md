# 배포 실패 빠른 해결 가이드

## 🎯 현재 상황

대시보드에 보이는 두 프로젝트:
- **"degree-forge"**: "Deploying" (노란색) → 진행 중, 기다리면 됨
- **"trend-shop-compass"**: "Failed" (빨간색) → 실패, 확인 필요

## ✅ "Deploying" 상태인 경우

**아무것도 하지 마세요!** 진행 중입니다.

- GitHub Actions가 실행 중
- 보통 3-10분 소요
- 완료되면 자동으로 "Deployed"로 변경됨
- 또는 실패하면 "Failed"로 변경됨

**확인 방법:**
1. 프로젝트 카드 클릭
2. "Monitor" 탭에서 진행 상황 확인
3. GitHub Actions 링크로 직접 확인

## ❌ "Failed" 상태인 경우

### 즉시 확인할 것들

#### 1. GitHub Actions 로그 확인
1. 프로젝트 카드 클릭 ("trend-shop-compass")
2. "Monitor" 탭 접속
3. "View Logs" 버튼 클릭
4. 에러 메시지 확인

#### 2. 일반적인 실패 원인

**원인 A: VERCEL_TOKEN 없음**
```
에러: "You defined "--token", but it's missing a value"
```
**해결:**
1. GitHub 리포지토리 접속 (trend-shop-compass)
2. Settings > Secrets and variables > Actions
3. `VERCEL_TOKEN` 추가:
   - Name: `VERCEL_TOKEN`
   - Value: Vercel Dashboard > Settings > Tokens에서 생성

**원인 B: 빌드 에러**
```
에러: 빌드 중 에러 발생
```
**해결:**
1. 로컬에서 `npm run build` 테스트
2. 에러 수정
3. GitHub에 푸시
4. 자동으로 재배포 또는 "Redeploy" 클릭

**원인 C: Vercel 프로젝트 미링크**
```
에러: "vercel pull failed" 또는 "Project not found"
```
**해결:**
1. Vercel Dashboard 접속
2. 프로젝트가 GitHub 리포지토리와 연결되어 있는지 확인
3. 연결되어 있지 않으면 "Import Project"로 연결

## 🚀 성공적인 배포가 되려면?

### 필수 체크리스트

- [ ] **GitHub Secrets 설정**
  - [ ] `VERCEL_TOKEN`이 GitHub Repository Secrets에 있음
  - [ ] 토큰이 유효함 (만료되지 않음)

- [ ] **Vercel 프로젝트 연결**
  - [ ] Vercel Dashboard에서 프로젝트 확인
  - [ ] GitHub 리포지토리와 연결되어 있음

- [ ] **빌드 성공**
  - [ ] 로컬에서 `npm run build` 성공
  - [ ] 빌드 에러 없음

- [ ] **GitHub Actions 활성화**
  - [ ] 리포지토리 > Settings > Actions > Allow all actions
  - [ ] `.github/workflows/deploy.yml` 파일 존재

### 배포 성공 조건

1. ✅ GitHub Actions 워크플로우가 성공적으로 완료됨
2. ✅ 상태가 "Deployed" (초록색)로 변경됨
3. ✅ 배포 URL이 자동 설정됨

## 🆘 실패한 프로젝트 확인하기

### "trend-shop-compass" 프로젝트

1. **프로젝트 카드 클릭**
2. **"Monitor" 탭 확인**
   - 에러 메시지 확인
   - "View Logs" 버튼으로 GitHub Actions 로그 확인
   - "Analyze Error with AI" 버튼으로 AI 분석 (있으면)

3. **에러에 따라 해결:**
   - VERCEL_TOKEN 없음 → Secrets에 추가
   - 빌드 에러 → 코드 수정 후 재배포
   - 프로젝트 미링크 → Vercel에서 연결

## 📊 상태별 의미

| 상태 | 색상 | 의미 | 액션 |
|------|------|------|------|
| **Deployed** | 🟢 초록 | 성공! | 사이트 접속 가능 |
| **Deploying** | 🟡 노랑 | 진행 중 | **기다리기** |
| **Failed** | 🔴 빨강 | 실패 | 로그 확인 후 수정 |
| **Pending** | ⚪ 회색 | 대기 | 트리거 대기 |

## 💡 빠른 해결 방법

### 방법 1: AI 에러 분석기 사용 (가장 빠름)
1. 실패한 프로젝트 > Monitor 탭
2. "Analyze Error with AI" 버튼 클릭
3. AI가 원인과 해결 방법 제안

### 방법 2: 재배포
1. 프로젝트 상세 페이지
2. "Redeploy" 버튼 클릭
3. 문제가 자동 해결되었으면 성공

### 방법 3: GitHub Actions에서 확인
1. GitHub 리포지토리 접속
2. Actions 탭 > 최신 실행 클릭
3. 에러 로그 확인
4. 에러 메시지에 따라 수정

## 🔄 다음 단계

### "degree-forge" 프로젝트
- **지금**: 기다리기 (Deploying 중)
- **완료 예상**: 몇 분 후
- **성공 시**: "Deployed"로 변경, 사이트 접속 가능
- **실패 시**: "Failed"로 변경, 위의 실패 해결 방법 따르기

### "trend-shop-compass" 프로젝트
- **지금**: 에러 확인 필요
- **조치**: 프로젝트 상세 페이지 > Monitor 탭 > 에러 확인
- **해결 후**: "Redeploy" 버튼으로 재시도

