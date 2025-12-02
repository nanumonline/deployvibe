# Hostinger 409 Conflict 에러 해결 가이드

## ❌ 문제

`GET https://nanum.online/ 409 (Conflict)` 에러가 발생합니다.

---

## 🔍 원인 분석

409 Conflict 에러는 일반적으로 다음 원인으로 발생합니다:

1. **서버 측 파일 충돌**: 파일이 이미 사용 중이거나 잠겨있음
2. **.htaccess 설정 충돌**: RewriteRule 규칙이 충돌하거나 잘못 설정됨
3. **파일 권한 문제**: 디렉토리나 파일 권한이 올바르지 않음
4. **Hostinger 서버 측 문제**: 서버 리소스 부족 또는 설정 문제

---

## ✅ 해결 방법

### 방법 1: .htaccess 파일 단순화 (가장 일반적인 해결책)

현재 `.htaccess` 파일에 `RewriteEngine`이 여러 번 선언되어 충돌할 수 있습니다.

**개선된 `.htaccess` 파일**:

```apache
# DeployVibe - Hostinger 배포용 .htaccess 설정

# ============================================
# Rewrite Engine (한 번만 선언)
# ============================================
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # HTTPS 강제 (HTTP 접속 시 HTTPS로 리다이렉트)
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # www 제거 (www.nanum.online → nanum.online)
  RewriteCond %{HTTP_HOST} ^www\.(.*)$ [NC]
  RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
  
  # SPA 라우팅 지원
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# ============================================
# Gzip 압축
# ============================================
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json
</IfModule>

# ============================================
# 브라우저 캐싱
# ============================================
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/* "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
```

**주요 변경사항**:
- `RewriteEngine On`을 한 번만 선언
- 모든 리다이렉트 규칙을 하나의 블록으로 통합
- 불필요한 보안 헤더 제거 (충돌 가능성 감소)

---

### 방법 2: Hostinger 파일 관리자 확인

1. **Hostinger cPanel 접속**
2. **File Manager 열기**
3. **`public_html` 디렉토리 확인**:
   - `index.html` 파일이 있는지 확인
   - `.htaccess` 파일 권한 확인 (644 또는 755)
   - 파일이 잠겨있지 않은지 확인

---

### 방법 3: 파일 재업로드

**FTP/SFTP로 재업로드**:

1. 기존 파일 백업
2. 모든 파일 삭제 (`.htaccess` 제외하고 테스트)
3. `dist/` 파일들을 다시 업로드
4. `.htaccess` 파일 업로드

---

### 방법 4: .htaccess 비활성화 테스트

409 에러의 원인이 `.htaccess`인지 확인:

1. `.htaccess` 파일을 임시로 `.htaccess.backup`로 이름 변경
2. `https://nanum.online` 접속 테스트
3. 정상 작동하면 → `.htaccess` 문제
4. 여전히 409 에러면 → 서버 측 문제

---

## 🔧 단계별 해결 가이드

### 1단계: 최소한의 .htaccess로 테스트

먼저 가장 단순한 `.htaccess`로 테스트:

```apache
# 최소한의 설정으로 시작
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # SPA 라우팅만 (리다이렉트 없이)
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

이 파일을 업로드하고 테스트해보세요.

### 2단계: HTTPS 리다이렉트 추가

1단계가 성공하면 HTTPS 리다이렉트 추가:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # HTTPS 강제
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # SPA 라우팅
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 3단계: www 제거 추가

2단계가 성공하면 www 제거 추가:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # HTTPS 강제
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # www 제거
  RewriteCond %{HTTP_HOST} ^www\.(.*)$ [NC]
  RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
  
  # SPA 라우팅
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## 💡 Hostinger 특화 해결책

### 문제: Hostinger에서 mod_rewrite가 제대로 작동하지 않음

**해결**:
1. Hostinger 지원팀에 문의하여 `mod_rewrite` 활성화 확인
2. 또는 `.htaccess` 파일명 확인 (숨김 파일이어야 함)
3. 파일 권한 확인 (644 또는 755)

### 문제: 파일 권한 문제

**해결**:
```bash
# FTP 클라이언트에서
# 디렉토리: 755
# 파일: 644
```

### 문제: 서버 측 충돌

**해결**:
1. Hostinger 지원팀에 문의
2. 서버 로그 확인 요청
3. 다른 파일이 `nanum.online` 도메인을 사용 중인지 확인

---

## 🚨 긴급 해결책

409 에러가 계속 발생하면:

1. **Hostinger 지원팀에 문의**:
   - 에러 메시지: "409 Conflict on GET /"
   - 발생 시간
   - `.htaccess` 설정 내용

2. **임시 해결책**:
   - `.htaccess` 파일 삭제
   - 기본 `index.html`만 업로드하여 테스트
   - 정상 작동하면 `.htaccess` 문제 확실

3. **대체 방법**:
   - 다른 도메인으로 테스트
   - 서브도메인 사용 (예: `app.nanum.online`)

---

## 📋 체크리스트

- [ ] `.htaccess` 파일이 올바른 형식인지 확인
- [ ] `RewriteEngine On`이 한 번만 선언되어 있는지 확인
- [ ] 파일 권한이 올바른지 확인 (644 또는 755)
- [ ] `index.html` 파일이 존재하는지 확인
- [ ] 다른 파일이 도메인을 점유하고 있지 않은지 확인
- [ ] Hostinger 지원팀에 문의 (필요시)

---

## 🎯 권장 .htaccess (최적화)

409 에러를 방지하는 최적화된 버전:

```apache
# DeployVibe - 최적화된 .htaccess (409 에러 방지)

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # HTTPS 강제
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # www 제거
  RewriteCond %{HTTP_HOST} ^www\.(.*)$ [NC]
  RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
  
  # SPA 라우팅
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**이 버전의 장점**:
- `RewriteEngine` 한 번만 선언
- 충돌 가능성 최소화
- 필수 기능만 포함

---

## 📚 참고 자료

- [Hostinger 배포 가이드](../deployment/HOSTINGER_DEPLOYMENT_GUIDE.md)
- [Apache mod_rewrite 문서](https://httpd.apache.org/docs/current/mod/mod_rewrite.html)

