# 환경 변수 통일 가이드

## ✅ 완료된 작업

`.env.local` 파일이 2개에서 **1개로 통일**되었습니다!

### 변경 사항

1. **루트 `.env.local`**에 모든 환경 변수 포함
   - 프론트엔드용: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - API 서버용: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (fallback 지원)
   - 공통: `VITE_APP_URL`, `GEMINI_API_KEY`

2. **API 서버 코드 수정**
   - `api/utils/supabase.ts`에서 `VITE_` 접두사 fallback 지원
   - 루트 `.env.local`의 `VITE_SUPABASE_URL`도 읽을 수 있음

3. **`api/.env.local` 삭제**
   - 더 이상 필요 없음
   - 백업 파일: `api/.env.local.backup` (필요시 참고)

## 📝 현재 구조

```
프로젝트 루트/
├── .env.local          ← 모든 환경 변수가 여기 있음!
│   ├── VITE_SUPABASE_URL=...      (프론트엔드용)
│   ├── VITE_SUPABASE_ANON_KEY=... (프론트엔드용)
│   ├── SUPABASE_URL=...           (API 서버용, fallback 지원)
│   ├── SUPABASE_ANON_KEY=...      (API 서버용, fallback 지원)
│   ├── VITE_APP_URL=...
│   └── GEMINI_API_KEY=...
│
└── api/
    └── .env.local      ← 삭제됨 (더 이상 필요 없음)
```

## 🔧 API 서버 환경 변수 읽기 방식

API 서버는 다음 순서로 환경 변수를 읽습니다:

1. **`SUPABASE_URL`** (우선)
2. 없으면 **`VITE_SUPABASE_URL`** (fallback)

이렇게 하면:
- 루트 `.env.local`에 `SUPABASE_URL`이 있으면 그것을 사용
- 없으면 `VITE_SUPABASE_URL`을 사용 (자동 fallback)

## 📋 환경 변수 설정 예시

**루트 `.env.local`**:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# API Server Environment Variables (for backward compatibility)
SUPABASE_URL=https://ajqvcrvsgbksrnojmnzo.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# App Configuration
VITE_APP_URL=http://localhost:9090

# Gemini API (optional, for AI error analysis)
GEMINI_API_KEY=your_gemini_api_key_here
```

## 💡 장점

1. **중앙 관리**: 모든 환경 변수를 한 곳에서 관리
2. **중복 제거**: 같은 값을 두 곳에 입력할 필요 없음
3. **유지보수 용이**: 값 변경 시 한 번만 수정
4. **자동 fallback**: API 서버가 `VITE_` 접두사도 읽을 수 있어 유연함

## 🚨 주의사항

- `api/.env.local`은 삭제되었지만, 백업 파일(`api/.env.local.backup`)이 있습니다
- 환경 변수를 변경한 후에는 **서버를 재시작**해야 합니다
- `.env.local`은 Git에 커밋되지 않습니다 (`.gitignore`에 포함)

## 🔄 다음 단계

1. ✅ 루트 `.env.local` 확인
2. ✅ API 서버 재시작: `npm run dev:all`
3. ✅ 정상 작동 확인

## 📚 참고

- 프론트엔드: `VITE_` 접두사가 있는 변수만 클라이언트에 노출됨
- API 서버: `VITE_` 접두사가 있든 없든 모두 읽을 수 있음 (fallback 지원)
