# Hostinger 배포 가이드 (nanum.online)

DeployVibe를 Hostinger의 `nanum.online` 도메인에 배포하는 방법을 안내합니다.

## 📋 프로젝트 구조

- **프론트엔드**: Vite + React (정적 사이트)
- **API 서버**: Next.js (Node.js 서버)

## 🎯 배포 전략

Hostinger에서는 **정적 프론트엔드만 배포하는 것이 기본 시나리오**이며,
필요할 때만 별도의 API 서버를 추가하는 구조를 권장합니다.

### 옵션 1: 정적 사이트만 배포 (기본, API 서버 없음)
- 프론트엔드만 빌드하여 `public_html`에 업로드
- API 서버는 사용하지 않음 (클라이언트 사이드 모드로 동작)

### 옵션 2: 프론트엔드 + API 서버 모두 배포 (고급/보안 기능용)
- 프론트엔드: `public_html`에 배포
- API 서버: Node.js VPS 또는 Node.js 호스팅에 배포

---

## ✅ 옵션 1: 정적 사이트만 배포 (간단)

### 1단계: 프론트엔드 빌드

```bash
# 프로젝트 루트에서
npm run build
```

빌드 결과물이 `dist/` 디렉토리에 생성됩니다.

### 2단계: Hostinger에 업로드

**방법 A: File Manager 사용 (cPanel)**

1. Hostinger cPanel에 로그인
2. File Manager 열기
3. `public_html` 디렉토리로 이동
4. `dist/` 디렉토리의 모든 파일 업로드
   - `index.html`
   - `assets/` 폴더 전체

**방법 B: FTP/SFTP 사용**

```bash
# FTP 클라이언트 (FileZilla 등) 사용
# Host: FTP 호스트 주소
# Username: FTP 사용자명
# Password: FTP 비밀번호

# public_html에 dist/ 내용 업로드
```

### 3단계: .htaccess 파일 설정

`.htaccess` 파일을 `public_html`에 업로드하여 SPA 라우팅, HTTPS 강제, 성능 최적화를 설정합니다.

**프로젝트 루트에 있는 `.htaccess` 파일을 복사**하거나, 다음 내용으로 새로 생성하세요:

```apache
# 1. HTTPS 강제 및 www 제거
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  RewriteCond %{HTTP_HOST} ^www\.(.*)$ [NC]
  RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
</IfModule>

# 2. SPA 라우팅 지원
<IfModule mod_rewrite.c>
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# 3. Gzip 압축
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json
</IfModule>

# 4. 브라우저 캐싱
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/* "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
```

> 💡 **팁**: 프로젝트 루트의 `.htaccess` 파일에 더 완전한 설정(보안 헤더, MIME 타입 등)이 포함되어 있습니다. 해당 파일을 사용하는 것을 권장합니다.

### 4단계: 환경 변수 확인

프로덕션 환경 변수는 빌드 시점에 포함되므로, `.env.local`에 다음이 설정되어 있어야 합니다:

```env
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_API_URL=https://api.nanum.online/api  # 옵션 (API 서버 사용 시)
VITE_APP_URL=https://nanum.online
```

---

## 🚀 옵션 2: 프론트엔드 + API 서버 모두 배포

### Part A: 프론트엔드 배포

1. **빌드**:
   ```bash
   npm run build
   ```

2. **업로드**: `dist/` 내용을 `public_html`에 업로드

3. **환경 변수 설정**: `.env.local`에서 프로덕션 URL 설정
   ```env
   VITE_API_URL=https://api.nanum.online/api
   VITE_APP_URL=https://nanum.online
   ```

### Part B: API 서버 배포

#### 방법 1: Node.js VPS 사용 (권장)

Hostinger VPS 플랜이 있는 경우:

1. **SSH 접속**:
   ```bash
   ssh username@your-vps-ip
   ```

2. **Node.js 설치 확인**:
   ```bash
   node --version
   npm --version
   ```

3. **프로젝트 업로드**:
   ```bash
   # Git 사용 (권장)
   git clone https://github.com/nanumlab/vibe-deploy-console.git
   cd vibe-deploy-console
   
   # 또는 SFTP로 업로드
   ```

4. **API 서버 의존성 설치**:
   ```bash
   cd api
   npm install --production
   ```

5. **환경 변수 설정**:
   ```bash
   # api/.env.local 파일 생성
   nano api/.env.local
   ```
   
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_APP_URL=https://nanum.online
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key
   ```

6. **빌드**:
   ```bash
   cd api
   npm run build
   ```

7. **PM2로 실행** (백그라운드 실행):
   ```bash
   # PM2 설치
   npm install -g pm2
   
   # API 서버 실행
   cd api
   pm2 start npm --name "deployvibe-api" -- start
   pm2 save
   pm2 startup  # 재부팅 시 자동 시작 설정
   ```

8. **Nginx 리버스 프록시 설정** (선택사항):

   `/etc/nginx/sites-available/api.nanum.online`:
   ```nginx
   server {
       listen 80;
       server_name api.nanum.online;
   
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   ```bash
   # 심볼릭 링크 생성
   sudo ln -s /etc/nginx/sites-available/api.nanum.online /etc/nginx/sites-enabled/
   
   # Nginx 재시작
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **SSL 인증서 설치** (Let's Encrypt):
   ```bash
   sudo certbot --nginx -d api.nanum.online
   ```

#### 방법 2: Hostinger Node.js 호스팅 사용

Hostinger에 Node.js 호스팅 플랜이 있는 경우:

1. Hostinger 대시보드에서 Node.js 앱 생성
2. Git 저장소 연결 또는 파일 업로드
3. 환경 변수 설정 (Hostinger 대시보드에서)
4. 빌드 명령어 설정: `cd api && npm install && npm run build`
5. 시작 명령어 설정: `cd api && npm start`

---

## 🌐 도메인 설정

### 메인 도메인 (nanum.online)

1. Hostinger DNS 설정에서:
   - `A` 레코드: `@` → 서버 IP
   - `CNAME` 레코드: `www` → `nanum.online`

### API 서브도메인 (api.nanum.online)

VPS를 사용하는 경우:
- `A` 레코드: `api` → VPS IP

또는:
- `CNAME` 레코드: `api` → API 서버 호스팅 주소

---

## ✅ 배포 후 확인사항

### 1. 프론트엔드 확인

```bash
# 브라우저에서
https://nanum.online
```

- 페이지가 정상 로드되는지 확인
- 로그인이 작동하는지 확인
- 환경 변수가 올바르게 적용되었는지 확인

### 2. API 서버 확인

```bash
# 브라우저 또는 curl에서
https://api.nanum.online/api/project/create
# 또는
curl https://api.nanum.online/api/project/create
```

- 401 (Unauthorized) 응답이 나오면 정상 (라우트 존재)
- 404가 나오면 라우트 설정 문제

### 3. CORS 설정 확인

API 서버의 `api/next.config.js`에서:

```javascript
const allowedOrigin = process.env.VITE_APP_URL || "https://nanum.online";
```

---

## 🔧 문제 해결

### 문제 1: SPA 라우팅이 작동하지 않음

**해결**: `.htaccess` 파일 추가 (옵션 1 참조)

### 문제 2: API 서버 연결 실패

**해결**:
1. API 서버가 실행 중인지 확인: `pm2 status`
2. 포트가 열려있는지 확인: `netstat -tulpn | grep 3000`
3. 방화벽 설정 확인
4. CORS 설정 확인

### 문제 3: 환경 변수가 적용되지 않음

**해결**:
- 환경 변수는 **빌드 시점**에 포함됩니다
- 환경 변수 변경 후 **반드시 재빌드** 필요
- 프로덕션 환경 변수는 `.env.production` 파일 사용 가능

---

## 📝 체크리스트

배포 전:

- [ ] `.env.local`에 프로덕션 환경 변수 설정
- [ ] 프론트엔드 빌드 (`npm run build`)
- [ ] API 서버 빌드 (`cd api && npm run build`)
- [ ] Hostinger DNS 설정 완료
- [ ] SSL 인증서 설정 (Let's Encrypt)
- [ ] CORS 설정 확인

배포 후:

- [ ] https://nanum.online 접속 확인
- [ ] 로그인 작동 확인
- [ ] API 서버 연결 확인
- [ ] 프로젝트 생성 테스트
- [ ] 배포 기능 테스트

---

## 💡 참고 사항

1. **환경 변수 보안**: 프로덕션 환경 변수는 절대 Git에 커밋하지 마세요
2. **백업**: 배포 전 데이터베이스 백업 권장
3. **모니터링**: PM2 모니터링: `pm2 monit`
4. **로그 확인**: PM2 로그: `pm2 logs deployvibe-api`

---

## 🆘 도움이 필요하신가요?

배포 중 문제가 발생하면:
1. Hostinger 지원팀에 문의
2. PM2 로그 확인: `pm2 logs`
3. Nginx 로그 확인: `/var/log/nginx/error.log`
