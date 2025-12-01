# API 서버 사용 가이드

## 🎯 API 서버는 언제 사용되나요?

API 서버는 **보안이 중요한 작업**을 서버 사이드에서 안전하게 처리하기 위해 사용됩니다.

## 📋 주요 사용 사례

### ✅ API 서버를 사용해야 하는 경우

#### 1. **Integration(연동 계정) 기능 사용** ⭐ 가장 중요!

**문제점:**
- Integration에 저장된 토큰은 **암호화되어 있습니다**
- 복호화에는 **암호화 키가 필요**합니다
- **암호화 키를 브라우저에 노출하면 안 됩니다!**

**해결책:**
```typescript
// API 서버에서 안전하게 복호화
const decryptedToken = decryptToken(integration.encrypted_token, encryptionKey);
// ← 이 작업은 서버에서만 수행되어야 합니다!
```

**사용 시나리오:**
1. 사용자가 `/dashboard/settings/integrations`에서 Vercel 토큰을 등록
2. 토큰이 암호화되어 DB에 저장됨
3. Wizard에서 "Personal Vercel" Integration 선택
4. **API 서버가 암호화된 토큰을 복호화** → GitHub Secret에 주입

#### 2. **프로덕션 환경에서의 보안**

- 민감한 정보(토큰, 키)를 서버에서만 처리
- 클라이언트에 암호화 키가 노출되지 않음
- API 로직이 클라이언트 코드에서 숨겨짐

#### 3. **서버 사이드 로직 실행**

- GitHub API 호출을 서버에서 중앙 관리
- 에러 처리와 로깅을 서버에서 통합 관리
- Rate Limiting 적용 가능

---

### ❌ API 서버 없이도 되는 경우 (Fallback)

#### 1. **수동 토큰 입력**

**사용 시나리오:**
1. Wizard에서 "Enter Token Manually" 선택
2. Vercel 토큰을 직접 입력
3. **클라이언트 사이드에서 직접 GitHub API 호출**

**이 경우:**
- 암호화된 토큰을 복호화할 필요가 없음
- 사용자가 직접 입력한 평문 토큰을 사용
- API 서버 없이도 브라우저에서 처리 가능

#### 2. **개발/테스트 환경**

- 빠른 프로토타이핑
- API 서버 설정 없이 기능 테스트
- 로컬 개발 시 간편함

---

## 🔄 작동 방식 비교

### API 서버 사용 시

```
[프론트엔드] 
   ↓ POST /api/project/create
   ↓ { integrationId: "abc123", ... }
[API 서버]
   ↓ DB에서 Integration 조회
   ↓ 암호화된 토큰 복호화 (서버에서만!)
   ↓ GitHub Secret 암호화 및 업로드
   ↓ 워크플로우 파일 생성
   ↓ DB에 프로젝트 저장
   ↓ { success: true, projectId: "..." }
[프론트엔드]
   ↓ 프로젝트 상세 페이지로 이동
```

**장점:**
- ✅ 암호화 키가 브라우저에 노출되지 않음
- ✅ Integration 토큰을 안전하게 복호화
- ✅ 서버 사이드 로직 중앙 관리
- ✅ 프로덕션 환경에 적합

### 클라이언트 사이드 (Fallback)

```
[프론트엔드]
   ↓ createProjectFromAnalysis() 직접 호출
   ↓ GitHub API 직접 호출 (브라우저에서)
   ↓ Secret 암호화 (libsodium-wrappers 사용)
   ↓ 워크플로우 파일 생성
   ↓ DB에 프로젝트 저장
   ↓ { success: true, projectId: "..." }
[프론트엔드]
   ↓ 프로젝트 상세 페이지로 이동
```

**장점:**
- ✅ API 서버 설정 불필요
- ✅ 빠른 개발/테스트
- ✅ 단순한 구조

**단점:**
- ❌ Integration 사용 불가 (복호화 불가)
- ❌ 암호화 키가 브라우저에 노출될 수 있음
- ❌ 프로덕션 환경에 부적합

---

## 🚦 실제 사용 예시

### 예시 1: Integration 사용 (API 서버 필수)

```typescript
// Wizard.tsx
const handleDeploy = async () => {
  // Integration 선택
  const integrationId = "abc-123-def-456";
  
  // API 서버 호출
  const res = await fetch(`${API_BASE_URL}/project/create`, {
    method: "POST",
    body: JSON.stringify({
      integrationId, // ← API 서버가 이걸로 암호화된 토큰 복호화
      repo: { ... },
      framework: "Next.js",
    }),
  });
  
  // API 서버에서 안전하게 처리됨!
};
```

### 예시 2: 수동 토큰 입력 (API 서버 선택사항)

```typescript
// Wizard.tsx
const handleDeploy = async () => {
  // 수동 토큰 입력
  const manualToken = "vercel_xxx...";
  
  // 클라이언트 사이드에서 직접 처리 가능
  await createProjectFromAnalysis(
    repoUrl,
    analysisResult,
    { VERCEL_TOKEN: manualToken }, // ← 평문 토큰
    "vercel"
  );
  
  // 또는 API 서버 사용 가능 (envs로 전달)
};
```

---

## 💡 권장 사항

### 개발 환경 (기본 권장 플로우)
- **기본**: API 서버 없이 `npm run dev`만 사용 (클라이언트 모드)
- **필요할 때만**: `npm run dev:all`로 API 서버도 실행 (Integration/AI 분석 등)

### 프로덕션 환경
- **두 가지 전략** 중 선택:
  - 1) **정적 모드 (API 서버 없음)**: 수동 토큰/간단한 사용 시, 정적 호스팅 + 클라이언트 모드만 사용
  - 2) **서버 모드 (API 서버 포함)**: Integration/보안이 중요할 때, 별도 Node 서버에 API 배포
- 보안과 Integration이 중요한 경우에는 서버 모드를 권장합니다.

---

## 🔐 보안 비교

| 구분 | API 서버 사용 | 클라이언트 사이드 |
|------|--------------|------------------|
| **암호화 키 노출** | ❌ 노출 안 됨 | ⚠️ 브라우저에 노출 가능 |
| **Integration 사용** | ✅ 가능 | ❌ 불가능 (복호화 불가) |
| **토큰 복호화** | ✅ 서버에서 안전하게 | ❌ 불가능 |
| **프로덕션 적합성** | ✅ 적합 | ❌ 부적합 |
| **개발 편의성** | ⚠️ 서버 설정 필요 | ✅ 빠름 |

---

## 📝 요약

### API 서버를 사용해야 하는 경우:
1. ✅ **Integration 기능 사용** (가장 중요!)
2. ✅ 프로덕션 환경
3. ✅ 보안이 중요한 작업

### API 서버 없이도 되는 경우:
1. ✅ 수동 토큰 입력만 사용
2. ✅ 개발/테스트 환경
3. ✅ 빠른 프로토타이핑

### 현재 동작:
- Wizard는 **자동으로 API 서버를 먼저 시도**
- 연결 실패 시 **자동으로 클라이언트 사이드로 fallback**
- 사용자는 **별도 설정 없이** 작동합니다! 🎉

---

## 🎯 결론

**Integration 기능을 사용한다면 → API 서버 필수!**  
**수동 토큰 입력만 사용한다면 → API 서버 선택사항**

하지만 **보안과 안정성을 위해서는 항상 API 서버 사용을 권장합니다.**

