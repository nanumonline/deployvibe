# 다중 배포 가이드: Lovable + Hostinger 동시 배포

Lovable AI와 Hostinger에 **동시에 배포**할 수 있으며, **충돌이 발생하지 않습니다**. 이 문서에서는 두 배포 방식이 어떻게 공존할 수 있는지 설명합니다.

---

## ✅ 핵심 답변: 충돌하지 않습니다!

**Lovable AI 배포**와 **Hostinger 배포**는:
- ✅ **완전히 독립적인 서버**에 배포됨
- ✅ **서로 다른 URL/도메인** 사용
- ✅ **서로 다른 파일 시스템** (물리적으로 분리)
- ✅ **Git 저장소는 하나지만**, 각각 다른 호스팅에 배포

**→ 서로 영향을 주지 않으므로 충돌이 없습니다!**

---

## 📊 배포 구조 비교

### Lovable AI 배포

```
[Lovable AI 플랫폼]
  ↓
[빌드] (Lovable 서버에서)
  ↓
[배포] → Vercel 또는 Lovable 자체 호스팅
  ↓
URL: https://lovable.dev/프로젝트명 또는 https://프로젝트명.vercel.app
```

### Hostinger 배포

```
[로컬 컴퓨터]
  ↓
[빌드] (npm run build)
  ↓
[업로드] → Hostinger public_html 디렉토리
  ↓
URL: https://nanum.online
```

---

## 🔍 충돌이 없는 이유

### 1. 물리적으로 다른 서버

| 구분 | Lovable 배포 | Hostinger 배포 |
|------|-------------|---------------|
| **서버 위치** | Vercel/Cloudflare 등 | Hostinger 호스팅 서버 |
| **파일 저장소** | Lovable 플랫폼 관리 | Hostinger `public_html/` |
| **IP 주소** | 완전히 다름 | 완전히 다름 |

**→ 물리적으로 다른 서버이므로 파일이 섞일 수 없습니다!**

### 2. 서로 다른 URL/도메인

| 구분 | Lovable 배포 | Hostinger 배포 |
|------|-------------|---------------|
| **도메인** | `lovable.dev` 또는 `vercel.app` | `nanum.online` |
| **DNS** | Lovable/Vercel 관리 | Hostinger DNS 관리 |

**→ 서로 다른 도메인을 사용하므로 URL 충돌이 없습니다!**

### 3. Git 저장소는 공유하지만, 배포는 독립적

```
GitHub 저장소 (nanumlab/vibe-deploy-console)
  ├── 코드 소스 (공유)
  │
  ├── Lovable 배포
  │   └── Lovable이 자동으로 빌드 & 배포
  │       → https://lovable.dev/...
  │
  └── Hostinger 배포
      └── 로컬에서 빌드 → 수동 업로드
          → https://nanum.online
```

**→ 같은 코드를 사용하지만, 배포는 완전히 독립적입니다!**

---

## 📋 현재 상태 분석

### Hostinger (`nanum.online`)

현재 `public_html` 디렉토리에:
- `.htaccess` 파일 ✅
- `default.php` 파일 ✅
- **`dist/` 파일들은 없음** (Lovable로만 배포된 상태)

**→ Hostinger에는 아직 실제 앱이 배포되지 않은 상태입니다!**

### Lovable 배포

- Lovable 플랫폼에서 "Publish"로 배포된 상태
- 별도 URL에서 동작 중 (예: `https://lovable.dev/...`)

---

## 🎯 권장 배포 전략

### 시나리오 1: 두 곳 모두 배포 (독립 운영)

**목적**: 
- Lovable: 개발/테스트 환경
- Hostinger: 프로덕션 환경 (`nanum.online`)

**작동 방식**:
```
1. 개발/테스트: Lovable URL 사용
2. 프로덕션: nanum.online 사용
3. 두 곳 모두 독립적으로 동작
```

**충돌 없음**: ✅ 서로 다른 도메인이므로 전혀 충돌하지 않습니다.

---

### 시나리오 2: Hostinger만 사용 (Lovable 중단)

**목적**: 
- Hostinger에만 배포
- Lovable 배포는 중단

**작동 방식**:
```
1. Lovable에서 "Unpublish" 또는 배포 비활성화
2. Hostinger에만 배포 관리
```

**충돌 없음**: ✅ 한 곳만 사용하므로 당연히 충돌 없습니다.

---

### 시나리오 3: Lovable만 사용 (Hostinger 비우기)

**목적**: 
- Lovable 배포만 사용
- Hostinger는 사용하지 않음

**작동 방식**:
```
1. Hostinger의 public_html은 비워두거나 기본 페이지만 유지
2. Lovable 배포만 사용
```

**충돌 없음**: ✅ 한 곳만 사용하므로 당연히 충돌 없습니다.

---

## ⚠️ 주의사항 (충돌은 아니지만 고려할 점)

### 1. 환경 변수 차이

**문제**: 두 배포가 서로 다른 환경 변수를 사용할 수 있음

**예시**:
- Lovable: `VITE_SUPABASE_URL=https://xxxxx.supabase.co` (Lovable 대시보드 설정)
- Hostinger: `VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co` (로컬 `.env.local`)

**영향**: 
- 두 URL에서 **다른 Supabase 프로젝트를 사용**하게 됨
- 데이터가 분리되어 보일 수 있음

**해결**:
- 두 곳 모두 **동일한 환경 변수**를 사용하도록 설정

---

### 2. 코드 버전 차이

**문제**: Git에 푸시한 후 Lovable과 Hostinger가 다른 버전의 코드를 사용할 수 있음

**예시**:
- Lovable: 자동으로 최신 코드 배포
- Hostinger: 수동 업로드라서 이전 버전일 수 있음

**영향**: 
- 두 URL에서 **다른 기능/버그**가 보일 수 있음

**해결**:
- Hostinger 배포 시 **최신 코드로 빌드 및 업로드**

---

## ✅ 실제 배포 예시

### Lovable + Hostinger 동시 사용

1. **Lovable 배포** (개발/테스트)
   ```
   Lovable AI → Publish
   → https://lovable.dev/프로젝트명
   → 테스트 및 개발에 사용
   ```

2. **Hostinger 배포** (프로덕션)
   ```bash
   # 로컬에서 빌드
   npm run build
   
   # Hostinger에 업로드
   - dist/ 파일들을 public_html에 업로드
   - .htaccess 파일 업로드
   ```
   ```
   → https://nanum.online
   → 실제 사용자에게 제공
   ```

**결과**: 
- 두 URL 모두 정상 작동 ✅
- 서로 영향을 주지 않음 ✅
- 충돌 없음 ✅

---

## 💡 권장 워크플로우

### 개발 워크플로우

```
1. 로컬에서 개발
   ↓
2. 테스트: Lovable에서 Publish → 테스트
   ↓
3. 프로덕션: 빌드 → Hostinger에 배포
```

**장점**:
- Lovable로 빠르게 테스트
- Hostinger는 프로덕션만 관리
- 두 환경 분리로 안전함

---

## 🎯 결론

### ✅ 충돌하지 않는 이유

1. **물리적으로 다른 서버**: 파일이 섞일 수 없음
2. **서로 다른 도메인**: URL 충돌 없음
3. **독립적인 배포 프로세스**: 서로 간섭하지 않음

### ⚠️ 주의할 점

1. **환경 변수 통일**: 두 배포가 같은 Supabase를 사용하도록
2. **코드 버전 관리**: Hostinger도 최신 코드로 업데이트

### 🚀 권장사항

- **개발/테스트**: Lovable 사용 (빠른 배포)
- **프로덕션**: Hostinger 사용 (자체 도메인)
- **두 곳 모두 사용 가능**: 충돌 없이 공존 가능

---

## 📚 참고 자료

- [Lovable vs Hostinger 배포 비교](./LOVABLE_VS_HOSTINGER_DEPLOYMENT.md)
- [Hostinger 배포 가이드](./HOSTINGER_DEPLOYMENT_GUIDE.md)

