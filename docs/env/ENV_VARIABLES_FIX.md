# Supabase 환경 변수 오류 해결 가이드

## ❌ 현재 오류

```
Missing Supabase environment variables. Please check your .env.local file.
```

이 오류는 Vite 개발 서버가 `.env.local` 파일의 환경 변수를 로드하지 못했을 때 발생합니다.

## ✅ 해결 방법

### 1단계: `.env.local` 파일 확인

루트 디렉토리에 `.env.local` 파일이 있고 다음 형식으로 설정되어 있는지 확인하세요:

```env
VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_URL=http://localhost:9090
```

⚠️ **중요**: 
- `VITE_` 접두사가 반드시 있어야 합니다
- 공백이나 따옴표가 없어야 합니다
- 주석(`#`)은 괜찮습니다

### 2단계: 개발 서버 완전히 재시작

**Vite는 `.env.local` 파일을 서버 시작 시에만 로드**하므로, 환경 변수를 변경한 후에는 **반드시 서버를 재시작**해야 합니다:

```bash
# 1. 현재 실행 중인 서버 중지 (Ctrl + C)

# 2. 서버 재시작
npm run dev
# 또는
npm run dev:all
```

### 3단계: 브라우저 캐시 클리어

브라우저에서도 캐시를 클리어하세요:

- **Chrome/Edge**: `Ctrl + Shift + Delete` → 캐시된 이미지 및 파일 삭제
- 또는 **하드 리프레시**: `Ctrl + Shift + R` (Windows/Linux) 또는 `Cmd + Shift + R` (Mac)

### 4단계: 환경 변수 로드 확인

개발 서버 콘솔에서 다음 메시지가 보이는지 확인:
- ❌ 에러 없음
- ✅ 서버가 정상적으로 시작됨

브라우저 콘솔에서 확인:
```javascript
// 브라우저 개발자 도구 콘솔에서 실행
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET');
```

두 값이 모두 설정되어 있어야 합니다.

## 🔍 문제 진단

### 문제 1: 서버를 재시작하지 않음

**증상**: 환경 변수를 추가/수정했는데도 여전히 오류 발생

**해결**: 개발 서버를 완전히 중지하고 재시작

```bash
# 1. 서버 중지 (Ctrl + C)
# 2. 재시작
npm run dev
```

### 문제 2: `.env.local` 파일 형식 오류

**증상**: 파일은 있는데 환경 변수가 로드되지 않음

**확인사항**:
- ✅ 파일 이름이 정확히 `.env.local`인가? (`.env.local.txt` 아님)
- ✅ `VITE_` 접두사가 있는가?
- ✅ 값에 공백이나 따옴표가 없는가?
- ✅ 파일이 루트 디렉토리에 있는가?

**올바른 형식**:
```env
VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**잘못된 형식**:
```env
# ❌ 따옴표 사용
VITE_SUPABASE_URL="https://ajqvcrvsgbksrnojmnzo.supabase.co"

# ❌ 공백 있음
VITE_SUPABASE_URL = https://ajqvcrvsgbksrnojmnzo.supabase.co

# ❌ VITE_ 접두사 없음
SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
```

### 문제 3: 파일 경로 문제

**확인**: `.env.local` 파일이 프로젝트 루트 디렉토리에 있는지 확인

```bash
# 현재 위치 확인
pwd

# .env.local 파일 확인
ls -la .env.local

# 파일 내용 확인
cat .env.local | grep VITE_
```

### 문제 4: Vite 캐시 문제

Vite의 캐시를 삭제하고 재시작:

```bash
# 1. 서버 중지
# 2. 캐시 삭제
rm -rf node_modules/.vite

# 3. 서버 재시작
npm run dev
```

## 📝 체크리스트

다음을 순서대로 확인하세요:

- [ ] `.env.local` 파일이 루트 디렉토리에 있음
- [ ] 파일 내용에 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`가 설정됨
- [ ] `VITE_` 접두사가 있음
- [ ] 값에 따옴표나 공백이 없음
- [ ] 개발 서버를 재시작함
- [ ] 브라우저 캐시를 클리어함
- [ ] 브라우저를 완전히 새로고침함 (Ctrl + Shift + R)

## 💡 팁

### 환경 변수를 빠르게 확인하는 방법

터미널에서:
```bash
cat .env.local | grep VITE_
```

브라우저 콘솔에서:
```javascript
Object.keys(import.meta.env).filter(k => k.startsWith('VITE_'))
```

### 자동 재시작 설정

일부 에디터(VS Code 등)에서는 `.env.local` 파일을 수정하면 자동으로 서버를 재시작하는 확장 기능이 있습니다.

## 🆘 여전히 문제가 발생하면

1. **터미널 로그 확인**: 서버 시작 시 에러 메시지가 있는지 확인
2. **브라우저 콘솔 확인**: 추가 에러 메시지 확인
3. **파일 권한 확인**: `.env.local` 파일이 읽을 수 있는지 확인

```bash
# 파일 권한 확인
ls -la .env.local

# 읽을 수 있는지 확인
cat .env.local
```

---

**요약**: 가장 일반적인 해결 방법은 **개발 서버를 완전히 재시작**하는 것입니다! 🚀
