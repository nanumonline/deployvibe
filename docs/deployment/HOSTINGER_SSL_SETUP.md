# Hostinger SSL 인증서 설정 가이드

## ❌ 문제

`ERR_SSL_VERSION_OR_CIPHER_MISMATCH` 에러가 발생합니다.

```
사이트에 보안 연결할 수 없음
nanum.online에서 지원되지 않는 프로토콜을 사용합니다.
```

이것은 **SSL/TLS 인증서가 설정되지 않았거나 올바르게 작동하지 않음**을 의미합니다.

---

## ✅ 해결 방법

### 방법 1: Hostinger에서 SSL 인증서 자동 발급 (권장)

Hostinger는 무료 SSL 인증서(Let's Encrypt)를 자동으로 제공합니다.

#### 단계별 가이드:

1. **Hostinger hPanel 로그인**
   - https://hpanel.hostinger.com 접속
   - 계정 로그인

2. **SSL 섹션 찾기**
   - 사이드바에서 **"SSL"** 또는 **"Security"** 메뉴 찾기
   - 또는 **"Advanced"** → **"SSL"** 클릭

3. **SSL 인증서 활성화**
   - `nanum.online` 도메인 선택
   - **"Install SSL"** 또는 **"Enable SSL"** 버튼 클릭
   - **"Let's Encrypt"** 선택 (무료)
   - 인증서 설치 시작

4. **대기 시간**
   - 인증서 발급: **5-30분**
   - DNS 전파: **최대 24시간** (일반적으로 몇 분~몇 시간)

5. **확인**
   - 브라우저에서 `https://nanum.online` 접속
   - 자물쇠 아이콘이 표시되는지 확인

---

### 방법 2: Auto SSL 활성화 (가장 쉬운 방법)

Hostinger의 Auto SSL 기능을 사용하면 자동으로 인증서가 발급됩니다.

1. **hPanel → SSL 메뉴**
2. **"Auto SSL"** 옵션 찾기
3. **활성화** 또는 **"Run Auto SSL"** 클릭
4. 도메인 선택: `nanum.online`
5. **"Run"** 클릭

**결과**: 자동으로 Let's Encrypt 인증서가 발급되고 설치됩니다.

---

### 방법 3: cPanel에서 SSL 설정

Hostinger가 cPanel을 제공하는 경우:

1. **cPanel 로그인**
2. **"SSL/TLS"** 섹션 찾기
3. **"Manage SSL Sites"** 클릭
4. `nanum.online` 도메인 선택
5. **"Run AutoSSL"** 또는 **"Install SSL Certificate"** 클릭
6. Let's Encrypt 선택
7. 설치 완료

---

## 🔍 SSL 인증서 상태 확인

### 온라인 도구 사용:

1. **SSL Labs**: https://www.ssllabs.com/ssltest/
   - 도메인 입력: `nanum.online`
   - SSL 인증서 상태 확인

2. **SSL Checker**: https://www.sslshopper.com/ssl-checker.html
   - 도메인 입력: `nanum.online`
   - 인증서 정보 확인

### 터미널에서 확인:

```bash
# SSL 인증서 정보 확인
openssl s_client -connect nanum.online:443 -servername nanum.online

# 간단한 확인
curl -I https://nanum.online
```

---

## ⚠️ 주의사항

### 1. DNS 전파 완료 후 SSL 발급

**중요**: SSL 인증서를 발급하려면:
- ✅ 네임서버가 Hostinger로 변경되어 있어야 함
- ✅ DNS A 레코드가 Hostinger 서버 IP를 가리켜야 함
- ✅ DNS 전파가 완료되어야 함

**DNS 전파 확인**:
```bash
dig A nanum.online
```

결과가 Hostinger 서버 IP(`185.158.133.1` 등)를 가리켜야 합니다.

---

### 2. HTTP에서 HTTPS로 리다이렉트

SSL 인증서가 설치된 후, `.htaccess` 파일에서 HTTPS 강제 리다이렉트가 설정되어 있는지 확인:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
```

---

### 3. 혼합 콘텐츠 문제

SSL 인증서가 설치되었지만 여전히 에러가 발생한다면:
- HTTP 리소스(이미지, 스크립트 등)가 혼합되어 있을 수 있음
- 모든 리소스가 HTTPS로 로드되는지 확인

---

## 🚨 문제 해결

### 문제 1: SSL 인증서 발급 실패

**원인**:
- DNS 전파 미완료
- 도메인이 다른 서버를 가리키고 있음

**해결**:
1. DNS A 레코드 확인
2. DNS 전파 완료 대기
3. 다시 SSL 발급 시도

---

### 문제 2: ERR_SSL_VERSION_OR_CIPHER_MISMATCH 계속 발생

**원인**:
- 인증서가 아직 전파 중
- 브라우저 캐시 문제

**해결**:
1. **브라우저 캐시 클리어**
   - `Ctrl + Shift + Delete` (Windows/Linux)
   - `Cmd + Shift + Delete` (Mac)

2. **시크릿 모드로 테스트**
   - 새로운 시크릿 창에서 접속

3. **DNS 캐시 플러시** (Mac/Linux)
   ```bash
   sudo dscacheutil -flushcache
   # 또는
   sudo killall -HUP mDNSResponder
   ```

4. **다른 네트워크에서 테스트**
   - 모바일 데이터로 접속 시도

---

### 문제 3: 인증서가 발급되었지만 자물쇠가 없음

**원인**:
- 혼합 콘텐츠 (HTTP + HTTPS)
- 인증서가 완전히 설치되지 않음

**해결**:
1. 브라우저 개발자 도구 → Console에서 에러 확인
2. HTTP 리소스 찾아서 HTTPS로 변경
3. SSL 인증서 재설치

---

## 📋 체크리스트

### SSL 인증서 발급 전:

- [ ] 네임서버가 Hostinger로 변경됨
- [ ] DNS A 레코드가 Hostinger 서버 IP를 가리킴
- [ ] DNS 전파 완료 확인 (`dig A nanum.online`)

### SSL 인증서 발급:

- [ ] Hostinger hPanel에서 SSL 메뉴 접속
- [ ] Auto SSL 활성화 또는 Let's Encrypt 설치
- [ ] 발급 완료 대기 (5-30분)

### SSL 인증서 발급 후:

- [ ] `https://nanum.online` 접속 테스트
- [ ] 자물쇠 아이콘 확인
- [ ] 브라우저에서 "안전한 연결" 표시 확인
- [ ] `.htaccess`에서 HTTPS 강제 리다이렉트 확인

---

## 💡 빠른 해결 방법

### 1단계: Hostinger hPanel 접속
- https://hpanel.hostinger.com
- 로그인

### 2단계: SSL 활성화
- SSL 메뉴 → Auto SSL 활성화
- 또는 Let's Encrypt 설치

### 3단계: 대기 및 확인
- 5-30분 대기
- `https://nanum.online` 접속 테스트

---

## 🎯 예상 타임라인

```
1. DNS 네임서버 변경 완료
   ↓
2. DNS 전파 대기 (1-48시간)
   ↓
3. SSL 인증서 발급 (5-30분)
   ↓
4. SSL 전파 완료 (즉시 ~ 몇 시간)
   ↓
5. 정상 작동 ✅
```

**전체 과정**: 일반적으로 **24-48시간** 소요

---

## 📚 참고 자료

- [Hostinger SSL 설정 가이드](https://www.hostinger.com/tutorials/how-to-install-free-ssl-certificate)
- [DNS 설정 가이드](./HOSTINGER_DNS_SETUP.md)
- [409 에러 해결 가이드](../troubleshooting/HOSTINGER_409_CONFLICT_FIX.md)

---

## 🆘 여전히 문제가 있으면

1. **Hostinger 지원팀 문의**
   - SSL 인증서 발급 오류
   - 도메인: nanum.online

2. **DNS 상태 재확인**
   ```bash
   dig A nanum.online
   dig NS nanum.online
   ```

3. **임시 해결책**
   - HTTP로 접속 (보안 경고 무시)
   - 또는 다른 서브도메인 사용

