# 🚨 긴급: 409 Conflict 에러 즉시 해결 가이드

## ❌ 현재 문제

`GET https://nanum.online/ 409 (Conflict)` 에러가 계속 발생합니다.

---

## ⚡ 즉시 시도할 해결책 (우선순위 순)

### 방법 1: .htaccess 파일 완전히 제거 (가장 빠른 확인)

**이것이 가장 확실한 방법입니다!**

1. Hostinger cPanel → File Manager
2. `public_html` 디렉토리로 이동
3. `.htaccess` 파일 찾기
4. 파일명을 `.htaccess.backup`로 변경 (또는 삭제)
5. 브라우저에서 `https://nanum.online` 접속

**결과**:
- ✅ 정상 작동 → `.htaccess` 문제 확실 → 방법 2로 진행
- ❌ 여전히 409 에러 → 서버 측 문제 → 방법 5로 진행

---

### 방법 2: 최소한의 .htaccess 사용

`.htaccess` 파일을 삭제했더니 작동했다면, 이제 최소한의 버전을 사용하세요.

**`.htaccess.minimal` 파일 내용** (프로젝트 루트에 있음):

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

이 파일을 `.htaccess`로 업로드하고 테스트하세요.

---

### 방법 3: public_html 디렉토리 확인

**Hostinger File Manager에서 확인할 사항**:

1. **`index.html` 파일 존재 확인**
   - 파일이 있는지 확인
   - 파일 크기가 0이 아닌지 확인
   - 파일 권한: 644

2. **`.htaccess` 파일 확인**
   - 파일이 있는지 확인
   - 파일 권한: 644
   - 파일 내용이 올바른지 확인

3. **다른 충돌 파일 확인**
   - `index.php` 파일이 있다면 임시로 이름 변경
   - `default.php` 파일이 있다면 임시로 이름 변경

---

### 방법 4: 파일 재업로드

**모든 파일을 새로 업로드**:

1. 기존 파일 백업
2. `public_html` 디렉토리의 모든 파일 삭제
3. 로컬에서 `npm run build` 실행
4. `dist/` 폴더의 모든 파일을 `public_html`에 업로드
5. `.htaccess.minimal` 파일을 `.htaccess`로 업로드

---

### 방법 5: Hostinger 서버 측 문제 (가장 가능성 높음)

**409 에러가 `.htaccess` 없이도 발생한다면**, 이것은 서버 측 문제입니다.

**확인할 사항**:

1. **Hostinger 지원팀에 문의**
   - 에러: "409 Conflict on GET /"
   - 도메인: nanum.online
   - 발생 시간
   - 서버 로그 확인 요청

2. **가능한 원인**:
   - 서버 측 파일 충돌
   - 도메인 설정 문제
   - 서버 리소스 부족
   - 다른 프로세스가 파일을 사용 중

3. **임시 해결책**:
   - 서브도메인 사용 (`app.nanum.online`)
   - 다른 호스팅 서비스로 테스트

---

## 🔍 진단 체크리스트

다음을 순서대로 확인하세요:

### 1단계: .htaccess 제거 테스트
- [ ] `.htaccess` 파일 삭제 또는 이름 변경
- [ ] 브라우저에서 접속 테스트
- [ ] 정상 작동 여부 확인

### 2단계: 파일 확인
- [ ] `index.html` 파일 존재 확인
- [ ] 파일 권한 확인 (644)
- [ ] 다른 충돌 파일 확인

### 3단계: 재업로드
- [ ] 로컬에서 새로 빌드
- [ ] 모든 파일 삭제 후 재업로드
- [ ] 테스트

### 4단계: 서버 측 확인
- [ ] Hostinger 지원팀에 문의
- [ ] 서버 로그 확인
- [ ] 대체 방법 고려

---

## 💡 추천 해결 순서

```
1. .htaccess 파일 삭제 → 테스트
   ↓
2. 정상 작동 → 최소한의 .htaccess 사용
   ↓
3. 여전히 409 → Hostinger 지원팀 문의
```

---

## 📝 Hostinger 지원팀 문의 템플릿

**제목**: 409 Conflict 에러 발생 - nanum.online

**내용**:
```
안녕하세요,

nanum.online 도메인에서 409 Conflict 에러가 계속 발생하고 있습니다.

에러 내용:
- GET https://nanum.online/ 409 (Conflict)
- GET https://nanum.online/favicon.ico 409 (Conflict)

확인 사항:
- .htaccess 파일을 제거해도 동일한 에러 발생
- index.html 파일은 정상적으로 업로드됨
- 파일 권한: 644

다음을 확인 부탁드립니다:
1. 서버 로그에서 409 에러 원인 확인
2. 도메인 설정 확인
3. 서버 측 파일 충돌 여부 확인

감사합니다.
```

---

## 🎯 결론

**가장 빠른 해결책**: `.htaccess` 파일 삭제 후 테스트

이것으로 문제가 해결되지 않으면 **Hostinger 서버 측 문제**일 가능성이 높습니다.

---

## 📚 추가 자료

- [상세 트러블슈팅 가이드](./docs/troubleshooting/HOSTINGER_409_CONFLICT_FIX.md)
- [Hostinger 배포 가이드](./docs/deployment/HOSTINGER_DEPLOYMENT_GUIDE.md)

