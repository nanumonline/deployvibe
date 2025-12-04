# Vercel 환경 변수 누락 에러 해결 가이드

## ❌ 발생한 에러

```
Uncaught Error: Missing Supabase environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY. 
Please set these in Vercel dashboard (Settings > Environment Variables) for production, 
or in .env.local file for local development. 
Current values: VITE_SUPABASE_URL=MISSING, VITE_SUPABASE_ANON_KEY=MISSING
```

이 에러는 Vercel 배포에서 Supabase 환경 변수가 설정되지 않았거나 빌드에 포함되지 않았을 때 발생합니다.

---

## 🔍 원인 분석

1. **Vercel 대시보드에 환경 변수가 설정되지 않음**
2. **환경 변수가 Production 환경에 설정되지 않음**
3. **환경 변수 설정 후 재배포가 되지 않음**
4. **빌드 시점에 환경 변수가 포함되지 않음**

---

## ✅ 해결 방법

### 1단계: Vercel 대시보드에서 환경 변수 설정

**Vercel 대시보드에서 환경 변수 추가:**

1. [Vercel 대시보드](https://vercel.com/dashboard)에 로그인
2. 프로젝트 선택 (nanum.online 배포 프로젝트)
3. **Settings** 탭 클릭
4. 왼쪽 메뉴에서 **Environment Variables** 클릭
5. 다음 환경 변수들을 **Production** 환경에 추가:

   **변수 1: VITE_SUPABASE_URL**
   - **Key**: `VITE_SUPABASE_URL`
   - **Value**: `https://ajqvcrvsgbksrnojmnzo.supabase.co`
   - **Environment**: **Production** 선택 (또는 **All** 선택)
   - **Add** 버튼 클릭

   **변수 2: VITE_SUPABASE_ANON_KEY**
   - **Key**: `VITE_SUPABASE_ANON_KEY`
   - **Value**: Supabase 대시보드에서 복사한 anon key
     - Supabase 대시보드 → Settings → API → `anon` `public` 키 복사
   - **Environment**: **Production** 선택 (또는 **All** 선택)
   - **Add** 버튼 클릭

   **변수 3: VITE_APP_URL** (선택사항이지만 권장)
   - **Key**: `VITE_APP_URL`
   - **Value**: `https://nanum.online`
   - **Environment**: **Production** 선택
   - **Add** 버튼 클릭

> ⚠️ **중요**: 
> - 각 변수를 개별적으로 추가해야 합니다
> - **Environment**를 **Production**으로 선택해야 합니다
> - 변수 값에 공백이나 따옴표가 없어야 합니다

---

### 2단계: Supabase ANON KEY 확인

**Supabase 대시보드에서 anon key 확인:**

1. [Supabase 대시보드](https://supabase.com/dashboard)에 로그인
2. 프로젝트 선택 (예: `ajqvcrvsgbksrnojmnzo`)
3. 왼쪽 사이드바에서 **Settings** (⚙️ 아이콘) 클릭
4. **API** 섹션 클릭
5. **Project API keys** 섹션에서:
   - **`anon` `public`** 키 찾기
   - **Copy** 버튼 클릭하여 복사
   - 이 값을 Vercel 환경 변수 `VITE_SUPABASE_ANON_KEY`에 붙여넣기

> 💡 **팁**: anon key는 `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` 형식의 긴 문자열입니다.

---

### 3단계: 재배포 트리거

**환경 변수를 설정한 후 반드시 재배포해야 합니다:**

**방법 1: Git Push (권장)**

```bash
# 빈 커밋으로 재배포 트리거
git commit --allow-empty -m "Trigger redeploy with environment variables"
git push origin main
```

**방법 2: Vercel 대시보드에서 재배포**

1. Vercel 대시보드 → 프로젝트 선택
2. **Deployments** 탭 클릭
3. 최신 배포의 **...** 메뉴 클릭
4. **Redeploy** 선택
5. ⚠️ **"Use existing Build Cache" 체크 해제** (환경 변수 반영을 위해)
6. **Redeploy** 버튼 클릭

---

### 4단계: 배포 확인

**배포가 완료되면:**

1. Vercel 대시보드의 **Deployments** 탭에서 배포 상태 확인
2. 배포가 성공적으로 완료되었는지 확인
3. 브라우저에서 `https://nanum.online` 접속
4. 브라우저 개발자 도구 콘솔에서 에러가 사라졌는지 확인

**환경 변수 확인 (브라우저 콘솔):**

```javascript
// 브라우저 콘솔에서 실행
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING');
```

두 값이 모두 설정되어 있어야 합니다.

---

## 🔧 문제 해결

### 문제 1: 환경 변수를 추가했는데도 여전히 MISSING

**원인**: 재배포가 되지 않았거나, 빌드 캐시가 사용됨

**해결:**

1. Vercel 대시보드에서 **Deployments** 탭 확인
2. 최신 배포가 환경 변수 추가 후에 생성되었는지 확인
3. 최신 배포가 아니라면 **Redeploy** (Build Cache 체크 해제)
4. 또는 Git에 push하여 새 배포 트리거

### 문제 2: 환경 변수가 Development에만 설정됨

**원인**: Environment를 Production으로 선택하지 않음

**해결:**

1. Vercel 대시보드 → Settings → Environment Variables
2. 각 변수의 **Environment** 확인
3. **Production**에 체크되어 있는지 확인
4. 없다면 변수 편집 → **Production** 체크 → Save

### 문제 3: ANON KEY가 올바르지 않음

**원인**: 잘못된 키를 복사했거나 공백이 포함됨

**해결:**

1. Supabase 대시보드에서 anon key 다시 확인
2. 전체 키를 정확히 복사 (앞뒤 공백 없이)
3. Vercel 환경 변수에서 다시 입력
4. Save 후 재배포

---

## 📋 체크리스트

환경 변수 설정 후 다음을 확인하세요:

- [ ] Vercel 대시보드에서 `VITE_SUPABASE_URL` 설정됨
- [ ] Vercel 대시보드에서 `VITE_SUPABASE_ANON_KEY` 설정됨
- [ ] 두 변수 모두 **Production** 환경에 설정됨
- [ ] 변수 값에 공백이나 따옴표가 없음
- [ ] Supabase anon key가 올바르게 복사됨
- [ ] 환경 변수 추가 후 재배포 완료
- [ ] 브라우저 콘솔에서 환경 변수가 SET로 표시됨
- [ ] 에러가 사라지고 애플리케이션이 정상 작동함

---

## 💡 참고 사항

### Vite 환경 변수 작동 방식

Vite는 빌드 시점에 `VITE_` 접두사가 있는 환경 변수를 JavaScript 번들에 포함시킵니다:

- **로컬 개발**: `.env.local` 파일에서 읽음
- **Vercel 배포**: Vercel 대시보드의 환경 변수에서 읽음
- **빌드 시점**: GitHub Actions의 `vercel pull` 명령어로 Vercel 환경 변수를 가져옴

### 환경 변수 우선순위

1. **Vercel 대시보드 환경 변수** (프로덕션 배포)
2. `.env.local` 파일 (로컬 개발)
3. 시스템 환경 변수

---

## 🆘 여전히 문제가 있나요?

위 단계를 모두 확인했는데도 문제가 해결되지 않으면:

1. **Vercel 배포 로그 확인:**
   - Vercel 대시보드 → Deployments → 최신 배포 클릭
   - 빌드 로그에서 환경 변수가 로드되었는지 확인

2. **GitHub Actions 로그 확인:**
   - GitHub 레포지토리 → Actions 탭
   - 최신 워크플로우 실행 로그 확인
   - `vercel pull` 단계에서 환경 변수가 가져와졌는지 확인

3. **브라우저 네트워크 탭 확인:**
   - 개발자 도구 → Network 탭
   - Supabase API 요청이 실패하는지 확인
   - 요청 URL과 헤더 확인

---

## 📝 관련 문서

- [Supabase 401 Unauthorized 해결 가이드](./SUPABASE_401_UNAUTHORIZED_FIX.md)
- [로그인 에러 해결 가이드](./LOGIN_ERROR_FIX.md)
- [Vercel 배포 가이드](../deployment/HOSTINGER_DEPLOYMENT_GUIDE.md)

