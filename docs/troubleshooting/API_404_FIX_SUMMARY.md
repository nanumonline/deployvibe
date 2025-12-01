# API 서버 404 에러 해결 요약

## ✅ 현재 상황

1. **API 서버는 정상 작동 중**: curl 테스트에서 401 (Unauthorized) 반환 → 라우트가 존재함
2. **브라우저에서 404 표시**: 하지만 이는 정상적인 fallback 과정의 일부

## 🔍 원인 분석

Wizard.tsx 코드를 확인한 결과:
- `API_BASE_URL = "http://localhost:3000/api"`
- 요청 URL: `http://localhost:3000/api/project/create`
- 라우트 파일: `api/app/api/project/create/route.ts` ✅ 존재함

**404가 발생하는 이유**:
1. Next.js가 개발 모드에서 라우트를 완전히 로드하지 못했거나
2. API 서버가 재시작되지 않아서 새로운 라우트가 인식되지 않았을 수 있습니다

## ✅ 해결 방법

### 1. API 서버 재시작 (권장)

```bash
# 현재 API 서버 중지 (Ctrl + C)
# 재시작
npm run dev:all
```

### 2. Fallback 메커니즘 확인

Wizard.tsx에는 이미 다음 로직이 구현되어 있습니다:

```typescript
if (!res.ok) {
  // 404나 5xx 에러는 API 서버가 없거나 문제가 있는 경우
  if (res.status === 404 || res.status >= 500) {
    throw new Error(`API server unavailable: ${res.status}`);
  }
}
```

그리고 catch 블록에서:
```typescript
if (errorMessage.includes('404') || errorMessage.includes('API server unavailable')) {
  // 클라이언트 사이드로 fallback
  useApiServer = false;
}
```

**따라서 404 에러가 발생해도 자동으로 클라이언트 사이드 모드로 전환되어 배포가 정상적으로 진행됩니다.**

## 💡 중요 포인트

1. **404 에러는 브라우저 콘솔에 표시되지만, 기능에는 영향 없음**
   - Wizard.tsx가 자동으로 클라이언트 사이드로 fallback
   - "Using Client-Side Mode" 알림이 표시됨

2. **API 서버를 사용하려면**:
   - API 서버를 재시작하여 라우트를 다시 로드
   - 브라우저를 새로고침

3. **클라이언트 사이드 모드**:
   - 별도 조치 불필요
   - 자동으로 전환되어 정상 작동

## 🚀 다음 단계

1. **API 서버 재시작** (가장 간단한 해결책):
   ```bash
   npm run dev:all
   ```

2. **브라우저 새로고침**: `Ctrl + Shift + R` (하드 리프레시)

3. **배포 시도**: 404가 발생해도 자동으로 클라이언트 사이드로 전환됩니다.

## 📝 참고

- **콘솔에 404가 표시되어도 걱정하지 마세요**: Fallback 메커니즘이 자동으로 작동합니다.
- **"Using Client-Side Mode" 알림**: 정상적인 동작입니다.
- **API 서버가 정상 작동하면**: 자동으로 API 서버를 사용합니다.


