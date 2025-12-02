# Lovable AI Publish vs Hostinger 배포 비교

이 문서는 **Lovable AI에서 Publish**하는 것과 **Hostinger에 `/dist` 업로드**하는 것의 차이점을 명확히 설명합니다.

---

## 🎯 핵심 차이점 요약

| 구분 | Lovable AI Publish | Hostinger /dist 업로드 |
|------|-------------------|----------------------|
| **배포 방식** | 자동 배포 (플랫폼 관리) | 수동 배포 (직접 업로드) |
| **호스팅 서비스** | Vercel (또는 Lovable 자체 서버) | Hostinger 정적 호스팅 |
| **환경 변수** | Lovable 대시보드에서 설정 | 빌드 시점에 코드에 포함 |
| **빌드 프로세스** | Lovable 플랫폼에서 자동 빌드 | 로컬에서 수동 빌드 |
| **업데이트** | 코드 변경 시 자동 재배포 | 수동으로 빌드 → 업로드 |
| **비용** | Lovable 플랫폼 비용 | Hostinger 호스팅 비용 |

---

## 1️⃣ Lovable AI Publish 방식

### 작동 방식

1. **Lovable AI 플랫폼에서 "Publish" 버튼 클릭**
2. **Lovable이 자동으로**:
   - 코드를 빌드
   - 환경 변수를 자동 설정
   - Vercel (또는 자체 서버)에 배포
   - 배포 URL 자동 생성

### 특징

✅ **장점**:
- 한 번의 클릭으로 배포 완료
- 환경 변수를 플랫폼에서 관리 (코드에 하드코딩 불필요)
- 자동 업데이트 (코드 변경 시)
- 최적화된 빌드 설정 자동 적용

❌ **단점**:
- Lovable 플랫폼에 의존
- 커스텀 도메인 설정 제한적
- 호스팅 비용이 추가될 수 있음
- 배포 프로세스를 완전히 제어하기 어려움

---

## 2️⃣ Hostinger /dist 업로드 방식

### 작동 방식

1. **로컬에서 빌드**:
   ```bash
   npm run build
   # → dist/ 폴더 생성
   ```

2. **환경 변수 확인**:
   - `.env.local`에 프로덕션 값 설정
   - 빌드 시점에 환경 변수가 **코드에 포함**됨 (Vite는 `import.meta.env`로 처리)

3. **Hostinger에 업로드**:
   - `dist/` 폴더의 모든 파일을 `public_html`에 업로드

4. **서버 설정**:
   - `.htaccess` 파일로 SPA 라우팅 설정

### 특징

✅ **장점**:
- 완전한 제어권 (호스팅 서버, 도메인, 설정)
- 자체 도메인 사용 가능 (예: `nanum.online`)
- 호스팅 비용 절약 (기존 Hostinger 플랜 활용)
- 독립적 운영 (Lovable 플랫폼 불필요)

❌ **단점**:
- 수동 작업 필요 (빌드 → 업로드)
- 환경 변수 변경 시 재빌드 필요
- 서버 설정 (`.htaccess` 등) 직접 관리

---

## ⚠️ 중요한 차이점: 환경 변수 처리

### Lovable AI Publish

- **환경 변수는 런타임에 주입됨**
- Lovable 대시보드에서 환경 변수 설정
- 코드에는 환경 변수가 포함되지 않음
- 배포 후에도 환경 변수 변경 가능

### Hostinger /dist 업로드

- **환경 변수는 빌드 시점에 코드에 포함됨** ⚠️
- `.env.local` 파일의 값이 빌드된 JavaScript에 포함
- 빌드 후에는 환경 변수 변경 불가
- 환경 변수 변경 시 **반드시 재빌드 필요**

---

## 📋 실제 차이 예시

### 예시 1: Supabase URL 변경

#### Lovable AI 방식:
```
1. Lovable 대시보드에서 환경 변수 수정
2. "Publish" 클릭 → 자동 재배포
3. 완료 ✅
```

#### Hostinger 방식:
```
1. .env.local 파일 수정
2. npm run build (재빌드)
3. dist/ 폴더를 Hostinger에 업로드
4. 완료 ✅
```

### 예시 2: 코드 변경 후 배포

#### Lovable AI 방식:
```
1. Lovable AI에서 코드 수정
2. "Publish" 클릭 → 자동 빌드 및 배포
3. 완료 ✅ (1-2분 소요)
```

#### Hostinger 방식:
```
1. 로컬에서 코드 수정
2. git commit & push
3. npm run build (로컬에서 빌드)
4. dist/ 파일들을 Hostinger에 업로드
5. 완료 ✅ (5-10분 소요, 업로드 시간 포함)
```

---

## 🔍 결과가 다를 수 있는 이유

### 1. 환경 변수 차이

**Lovable AI Publish**:
- Lovable 대시보드에서 설정한 환경 변수 사용
- 예: `VITE_SUPABASE_URL=https://xxxxx.supabase.co` (Lovable에서 설정)

**Hostinger /dist 업로드**:
- 로컬 `.env.local`에서 설정한 환경 변수 사용
- 예: `VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co` (로컬에서 설정)

**→ 만약 두 곳의 환경 변수가 다르면, 배포 결과도 달라집니다!**

### 2. 빌드 설정 차이

**Lovable AI**:
- Lovable 플랫폼의 최적화된 빌드 설정 사용
- 플러그인, 최적화 옵션 등이 자동 설정

**Hostinger**:
- 로컬 `vite.config.ts`의 설정 사용
- 개발 플러그인(`lovable-tagger` 등)이 포함될 수 있음

### 3. 서버 설정 차이

**Lovable AI**:
- Vercel 자동 설정 (SPA 라우팅, HTTPS 등)

**Hostinger**:
- `.htaccess` 파일로 수동 설정 필요
- 설정이 잘못되면 라우팅 오류 발생 가능

---

## ✅ 해결 방법: 동일한 결과 만들기

### 1. 환경 변수 통일

**로컬 `.env.local` 파일에 Lovable과 동일한 값 설정**:

```env
VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
VITE_SUPABASE_ANON_KEY=...(올바른 anon key)...
VITE_APP_URL=https://nanum.online
VITE_USE_API_SERVER=false
```

### 2. 빌드 설정 확인

**`vite.config.ts` 확인**:
- 프로덕션 빌드 시 개발 플러그인 제외되는지 확인
- `lovable-tagger`는 개발 모드에서만 실행되도록 설정됨 (이미 적용됨)

### 3. 빌드 및 검증

**빌드 전 확인**:
```bash
# 1. 환경 변수 확인
cat .env.local | grep VITE_

# 2. 빌드
npm run build

# 3. 빌드 결과 확인
ls -la dist/

# 4. 로컬에서 빌드 결과 테스트
npm run preview
```

**빌드된 파일 확인**:
- `dist/assets/index-*.js` 파일을 열어서 환경 변수가 올바르게 포함되었는지 확인
- `import.meta.env.VITE_SUPABASE_URL` 검색 → 올바른 URL이 있는지 확인

---

## 💡 권장 사항

### Hostinger 배포 전 체크리스트

1. ✅ **`.env.local`에 프로덕션 환경 변수 설정 확인**
   ```env
   VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
   VITE_SUPABASE_ANON_KEY=...(프로덕션 anon key)...
   VITE_APP_URL=https://nanum.online
   ```

2. ✅ **로컬에서 빌드 테스트**
   ```bash
   npm run build
   npm run preview
   # → http://localhost:4173 에서 테스트
   ```

3. ✅ **빌드 결과물 확인**
   - `dist/index.html` 파일 확인
   - `dist/assets/` 폴더에 JavaScript/CSS 파일 생성 확인

4. ✅ **Hostinger 업로드**
   - `dist/` 내용을 `public_html`에 업로드
   - `.htaccess` 파일 설정 확인

5. ✅ **배포 후 테스트**
   - `https://nanum.online` 접속
   - 로그인, 주요 기능 테스트

---

## 🎯 결론

**결과가 다른 이유**:
1. **환경 변수가 다름** → 가장 큰 원인
2. **빌드 시점이 다름** → 코드 변경 후 재빌드 필요
3. **서버 설정이 다름** → `.htaccess` 설정 확인

**해결책**:
- `.env.local`에 **프로덕션 환경 변수를 정확히 설정**
- **빌드 전에 항상 환경 변수 확인**
- **배포 후 실제 동작 테스트**

---

## 📚 참고 자료

- [Hostinger 배포 가이드](./HOSTINGER_DEPLOYMENT_GUIDE.md)
- [환경 변수 설정 가이드](../env/API_SERVER_ENV_SETUP.md)
- [프로젝트 구조 가이드](../getting-started/PROJECT_STRUCTURE.md)

