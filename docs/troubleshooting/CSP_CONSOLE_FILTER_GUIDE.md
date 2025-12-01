# CSP 경고 콘솔 필터링 가이드 ⚡ 빠른 해결

## 🎯 1분 안에 해결하기

### Chrome/Edge (Mac)

1. **개발자 도구 열기**: `Cmd + Option + I`
2. **Console 탭** 클릭
3. **필터 입력창** (🔍 아이콘 또는 상단 필터 바) 클릭
4. 다음 중 하나 입력:
   ```
   -CSP -Content Security Policy -blob: -github
   ```
5. Enter 치면 끝! ✅

### Chrome/Edge (Windows/Linux)

1. **개발자 도구 열기**: `F12` 또는 `Ctrl + Shift + I`
2. **Console 탭** 클릭
3. **필터 입력창** 클릭
4. 다음 입력:
   ```
   -CSP -Content Security Policy -blob: -github
   ```
5. Enter 치면 끝! ✅

---

## 📸 스크린샷 가이드

### Chrome/Edge

```
개발자 도구 열기 (F12)
    ↓
Console 탭 클릭
    ↓
필터 입력창 찾기 (상단에 "Filter" 또는 🔍 아이콘)
    ↓
다음 텍스트 입력: -CSP -github
    ↓
경고가 사라집니다! ✨
```

---

## 🔍 필터 옵션 설명

### 옵션 1: 모든 CSP 경고 숨기기
```
-CSP -Content Security Policy
```

### 옵션 2: GitHub 관련 경고 숨기기
```
-github -blob:
```

### 옵션 3: 경고만 숨기고 에러는 보기
1. 필터 설정 아이콘 클릭
2. **"Warnings"** 체크 해제
3. **"Errors"** 체크 유지

### 옵션 4: 네트워크 메시지 숨기기
1. 필터 설정 아이콘 클릭
2. **"Hide network"** 체크

---

## ⚙️ 영구 필터 저장하기

Chrome DevTools는 필터를 자동으로 저장하지 않지만, 다음 방법으로 빠르게 적용할 수 있습니다:

### 방법 1: 북마클릿 사용
```javascript
javascript:(function(){const filter='-CSP -github -blob:';const console=document.querySelector('devtools-console');if(console){console.shadowRoot.querySelector('input').value=filter;}})();
```
이 코드를 북마크로 저장하고 개발자 도구가 열려 있을 때 실행하세요.

### 방법 2: 브라우저 확장 프로그램
- Chrome Web Store에서 "Console Filter" 검색
- 원하는 필터를 설정하고 자동 적용

---

## 🧪 테스트

필터가 제대로 작동하는지 확인:

1. 콘솔 필터에 `-CSP` 입력
2. 페이지 새로고침 (F5)
3. CSP 경고가 보이지 않으면 성공! ✅

---

## 📝 참고사항

- **필터는 세션마다 다시 설정해야 합니다**
  - 개발자 도구를 닫으면 필터가 초기화될 수 있습니다
- **에러는 여전히 표시됩니다**
  - 필터는 경고만 숨기고 실제 에러는 보여줍니다
- **프로덕션에서는 경고가 나타나지 않습니다**
  - 이 경고는 개발 환경에서만 발생합니다

---

## ✅ 완료!

이제 CSP 경고 없이 개발할 수 있습니다! 🎉

**추가 도움이 필요하면:**
- `CSP_WARNING_FIX.md` 파일 참고
- 애플리케이션 기능이 정상 작동하는지 확인

