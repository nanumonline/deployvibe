# Content Security Policy (CSP) 경고 해결 가이드

## 📋 문제 상황

브라우저 콘솔에 다음과 같은 경고가 나타납니다:

```
Loading the script 'blob:https://github.com/...' violates the following 
Content Security Policy directive: "script-src github.githubassets.com".
```

## 🔍 원인 분석

이 경고는 **무해한 콘솔 경고**입니다. 실제 애플리케이션 기능에는 영향을 주지 않습니다.

**정확한 원인:**
이 경고는 **GitHub 페이지의 CSP(Content Security Policy)**와 관련이 있습니다. DeployVibe 애플리케이션 자체의 문제가 아닙니다.

1. **브라우저 확장 프로그램**: GitHub 관련 확장 프로그램이 GitHub의 CSP를 적용하려고 시도
2. **Vite HMR**: 개발 서버의 Hot Module Replacement가 blob URL을 생성
3. **브라우저 내부 처리**: 브라우저가 GitHub 도메인의 CSP 정책을 참조

**중요:** 
- ✅ 이 경고는 **DeployVibe 앱의 기능에 전혀 영향이 없습니다**
- ✅ 로그인, 프로젝트 생성, 배포 등 모든 기능이 정상 작동합니다
- ✅ 단순히 콘솔에 경고만 표시될 뿐입니다

## ✅ 해결 방법

### 방법 1: 경고 무시 (가장 간단)

이 경고는 **기능에 영향을 주지 않으므로** 무시해도 됩니다.

**확인 방법:**
- 애플리케이션이 정상적으로 작동하는지 확인
- 에러가 아닌 **경고(Warning)**인지 확인
- 기능이 모두 정상 작동하면 문제 없음

### 방법 2: 콘솔 필터 설정 (개발 중) ⭐ **권장** → **[상세 가이드 보기](./CSP_CONSOLE_FILTER_GUIDE.md)**

브라우저 개발자 도구에서 CSP 경고를 필터링:

**빠른 해결 (1분):**
1. **개발자 도구 열기** (F12 또는 Cmd+Option+I)
2. **Console 탭** 클릭
3. **필터 입력창**에 다음 입력:
   ```
   -CSP -Content Security Policy -blob: -github
   ```
4. Enter 치면 경고가 사라집니다! ✅

**상세한 단계별 가이드는 [CSP_CONSOLE_FILTER_GUIDE.md](./CSP_CONSOLE_FILTER_GUIDE.md)를 참고하세요.**

**Firefox:**
1. **개발자 도구 열기** (F12)
2. **콘솔 탭** 클릭
3. **필터 아이콘** 클릭
4. **"Warnings"** 체크 해제

**Safari:**
1. **개발자 도구 열기** (Cmd+Option+C)
2. **콘솔 탭** 클릭
3. **필터 설정**에서 경고 숨김 옵션 선택

### 방법 3: index.html에 CSP 메타 태그 추가

명시적인 CSP 정책을 설정하여 경고를 줄일 수 있습니다:

```html
<meta http-equiv="Content-Security-Policy" 
      content="script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data: https:; 
               style-src 'self' 'unsafe-inline' https:; 
               img-src 'self' data: https:; 
               font-src 'self' data: https:;">
```

⚠️ **주의**: 이것은 개발 환경에서만 사용하고, 프로덕션에서는 더 엄격한 CSP를 설정해야 합니다.

### 방법 4: Vite 설정 조정

`vite.config.ts`에 개발 서버 설정 추가:

```typescript
export default defineConfig({
  server: {
    headers: {
      'Content-Security-Policy': "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data: https:;",
    },
  },
});
```

## 💡 권장 사항

### 개발 환경
- ✅ **경고 무시**: 기능에 영향 없음
- ✅ **콘솔 필터 사용**: 필요한 에러만 보기

### 프로덕션 환경
- ✅ **엄격한 CSP 설정**: 보안을 위해 적절한 CSP 정책 적용
- ✅ **실제 배포 환경에서 테스트**: 로컬 개발 경고는 무시 가능

## 🔍 경고 vs 에러

### 경고 (Warning) - 무시 가능
- 콘솔에 노란색으로 표시
- 애플리케이션 기능에 영향 없음
- 위의 CSP 경고는 이에 해당

### 에러 (Error) - 해결 필요
- 콘솔에 빨간색으로 표시
- 애플리케이션 기능에 실제 영향
- 즉시 해결 필요

## 📝 확인 체크리스트

다음 항목을 확인해보세요:

- [ ] 애플리케이션이 정상적으로 작동하나요?
- [ ] 로그인/로그아웃이 정상 동작하나요?
- [ ] 프로젝트 생성이 정상 동작하나요?
- [ ] 다른 기능들이 정상 동작하나요?

**모든 기능이 정상이면 경고는 무시해도 됩니다!** ✅

## 🆘 여전히 문제가 있나요?

만약 실제 기능에 문제가 있다면:

1. **브라우저 콘솔에서 실제 에러 확인**
   - 빨간색 에러 메시지 찾기
   - CSP 경고가 아닌 실제 에러인지 확인

2. **네트워크 탭 확인**
   - 실패한 요청이 있는지 확인
   - 404, 500 등의 에러 확인

3. **애플리케이션 동작 확인**
   - 어떤 기능이 작동하지 않는지 확인
   - CSP 경고와 실제 문제의 연관성 확인

---

## ✅ 결론

**CSP 경고는 무해하며 기능에 영향을 주지 않습니다.**

- 개발 중에는 무시해도 됩니다
- 프로덕션에서는 적절한 CSP 정책을 설정하세요
- 실제 기능 문제가 있다면 다른 원인을 찾아보세요

