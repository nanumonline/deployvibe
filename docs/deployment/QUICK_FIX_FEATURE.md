# Quick Fix 기능 가이드

## 🎯 개요

에러 메시지나 AI 제안사항을 클릭하여 **자동으로 에러를 수정**할 수 있는 기능입니다. 특히 환경 변수 누락 에러를 빠르게 해결할 수 있습니다.

---

## ✨ 주요 기능

### 1️⃣ 에러 메시지 클릭으로 Quick Fix
- 프로젝트 상세 페이지 (`ProjectMonitor`)에서 에러 메시지를 클릭하면 Quick Fix 다이얼로그가 열립니다.
- 환경 변수 에러(`Missing environment variable`)의 경우 자동으로 감지됩니다.

### 2️⃣ AI 제안사항 클릭으로 Quick Fix
- AI Error Analyzer에서 환경 변수 관련 제안을 클릭하면 Quick Fix가 열립니다.
- 제안사항 카드에 "💡" 아이콘이 표시되어 클릭 가능함을 알려줍니다.

### 3️⃣ 자동 환경 변수 감지
- 에러 메시지에서 누락된 환경 변수 이름을 자동으로 추출합니다.
- 예: `Error: Missing environment variable NEXT_PUBLIC_SUPABASE_URL` → `NEXT_PUBLIC_SUPABASE_URL` 추출

### 4️⃣ 자동 값 채우기
- `NEXT_PUBLIC_SUPABASE_URL`의 경우 현재 Supabase 세션에서 URL을 자동으로 가져옵니다.
- 다른 환경 변수는 사용자가 직접 입력합니다.

### 5️⃣ GitHub Secrets 자동 추가
- Quick Fix를 적용하면 GitHub Repository Secrets에 환경 변수가 자동으로 추가됩니다.
- 암호화되어 안전하게 저장됩니다.

---

## 📋 사용 방법

### 방법 1: 에러 메시지 클릭

1. **프로젝트 상세 페이지 접속**
   - `/dashboard/project/{projectId}` → "Overview & Deployments" 탭

2. **에러 발생 확인**
   - 배포가 실패하면 빨간색 에러 배너가 표시됩니다.
   - 에러 메시지에 마우스를 올리면 "💡 Click to Quick Fix" 배지가 나타납니다.

3. **에러 메시지 클릭**
   - 에러 메시지 박스를 클릭하면 Quick Fix 다이얼로그가 열립니다.

4. **값 입력 및 적용**
   - 환경 변수 이름이 자동으로 감지되어 표시됩니다.
   - `NEXT_PUBLIC_SUPABASE_URL`인 경우 값이 자동으로 채워집니다.
   - 다른 환경 변수는 직접 입력합니다.
   - "Apply Fix" 버튼 클릭

5. **완료 확인**
   - GitHub Secrets에 추가되었다는 메시지가 표시됩니다.
   - 이제 "Redeploy" 버튼으로 재배포할 수 있습니다.

### 방법 2: AI 제안사항 클릭

1. **AI Error Analyzer 열기**
   - 에러 배너에서 "Get AI Fix Suggestions" 버튼 클릭

2. **AI 분석 결과 확인**
   - "Suggestions" 섹션에서 환경 변수 관련 제안 확인

3. **제안사항 클릭**
   - 환경 변수 관련 제안 카드를 클릭하면 Quick Fix 다이얼로그가 열립니다.

4. **Quick Fix 적용**
   - 방법 1의 4-5단계와 동일

---

## 🔧 지원되는 에러 타입

현재 지원되는 Quick Fix:

### ✅ 환경 변수 누락 에러
- **에러 패턴**:
  - `Error: Missing environment variable NEXT_PUBLIC_SUPABASE_URL`
  - `Missing environment variable VERCEL_TOKEN`
  - `environment variable API_KEY is not set`

- **자동 처리**:
  - 환경 변수 이름 추출
  - GitHub Secrets에 자동 추가
  - `NEXT_PUBLIC_SUPABASE_URL`은 현재 세션에서 값 자동 채우기

### 🚧 향후 지원 예정
- 빌드 에러 자동 수정
- 설정 파일 자동 수정
- 코드 자동 수정

---

## 💡 Quick Fix 작동 원리

1. **에러 감지**: 에러 메시지에서 환경 변수 이름 추출
2. **값 수집**: 자동 또는 사용자 입력으로 환경 변수 값 가져오기
3. **암호화**: GitHub Public Key로 환경 변수 값 암호화
4. **GitHub Secrets 추가**: 암호화된 값을 GitHub Repository Secrets에 추가
5. **완료**: 재배포 준비 완료

---

## ⚠️ 주의사항

1. **GitHub 권한 필요**
   - Repository Secrets를 추가하려면 GitHub 저장소에 대한 쓰기 권한이 필요합니다.
   - GitHub 로그인이 되어 있어야 합니다.

2. **환경 변수 값 확인**
   - 자동으로 채워진 값이 정확한지 확인하세요.
   - 특히 `NEXT_PUBLIC_SUPABASE_URL`은 현재 세션의 URL을 사용하므로, 다른 프로젝트를 사용하는 경우 수정이 필요할 수 있습니다.

3. **Secret 이름 확인**
   - 환경 변수 이름이 그대로 GitHub Secret 이름으로 사용됩니다.
   - 예: `NEXT_PUBLIC_SUPABASE_URL` → GitHub Secret 이름: `NEXT_PUBLIC_SUPABASE_URL`

4. **워크플로우 파일 확인**
   - GitHub Actions 워크플로우 파일에서 환경 변수를 `secrets.` 접두사로 참조하는지 확인하세요.
   - 예: `${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}`

---

## 🔗 관련 문서

- [배포 워크플로우 가이드](./DEPLOYMENT_WORKFLOW_GUIDE.md)
- [AI 에러 분석](./AI_ERROR_ANALYSIS.md)
- [GitHub Secrets 설정](./VERCEL_TOKEN_ERROR_FIX.md)

---

## ❓ 자주 묻는 질문

### Q: Quick Fix를 적용한 후에도 에러가 발생해요
A: 재배포를 해야 합니다. Quick Fix는 GitHub Secrets에 환경 변수를 추가만 합니다. "Redeploy" 버튼을 클릭하여 재배포하세요.

### Q: NEXT_PUBLIC_SUPABASE_URL 값이 자동으로 채워지지 않아요
A: Supabase 환경 변수가 설정되지 않았을 수 있습니다. `.env.local` 파일에 `VITE_SUPABASE_URL`이 설정되어 있는지 확인하세요.

### Q: 환경 변수 이름을 감지하지 못해요
A: 에러 메시지 형식이 지원되지 않는 형식일 수 있습니다. 수동으로 GitHub Repository Settings에서 Secret을 추가하세요.

### Q: Quick Fix를 적용했는데도 배포가 실패해요
A: 
1. GitHub Secrets에 값이 올바르게 추가되었는지 확인
2. 워크플로우 파일에서 올바른 Secret 이름을 사용하는지 확인
3. 환경 변수 값 자체가 올바른지 확인 (예: Supabase URL이 정확한지)

