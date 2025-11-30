# AI 에러 분석 기능

Gemini API를 활용한 에러 분석 및 수정 제안 기능입니다.

## 📋 기능 개요

- **에러 메시지 분석**: 에러 메시지를 분석하여 원인 파악
- **수정 제안**: 구체적인 수정 제안 제공
- **단계별 가이드**: 문제 해결을 위한 단계별 가이드 제공
- **GitHub Actions 로그 분석**: 실제 워크플로우 로그를 분석하여 정확한 문제 파악

## 🚀 설정 방법

### 1. Gemini API 키 발급

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. API 키 생성
3. 생성된 키를 복사

### 2. 환경 변수 설정

**API 서버** (`api/.env.local`):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. 패키지 설치

```bash
cd api
npm install
```

Gemini API 패키지는 이미 `api/package.json`에 추가되어 있습니다:
- `@google/generative-ai`: Gemini API 클라이언트

## 📍 사용 위치

### 1. ProjectMonitor (배포 실패 시)
- 배포가 실패했을 때 "Get AI Fix Suggestions" 버튼 표시
- GitHub Actions 로그를 가져와서 분석

### 2. RedeployProgressDialog (Redeploy 에러 시)
- Redeploy 중 에러 발생 시 AI 분석 버튼 표시
- 에러 메시지와 컨텍스트 정보를 기반으로 분석

## 🔧 구현 세부사항

### API 엔드포인트

**POST `/api/ai/analyze-error`**

요청 본문:
```json
{
  "errorMessage": "Error: You defined --token, but it's missing a value",
  "projectId": "project-uuid",
  "runId": "12345678",
  "context": {
    "framework": "Vite",
    "deployTarget": "vercel",
    "repositoryUrl": "https://github.com/owner/repo"
  }
}
```

응답:
```json
{
  "success": true,
  "analysis": "The error indicates that VERCEL_TOKEN secret is not set in GitHub repository secrets...",
  "suggestions": [
    "Add VERCEL_TOKEN to GitHub Repository Secrets",
    "Check if the token is correctly configured",
    "..."
  ],
  "fixSteps": [
    "Go to Repository Settings > Secrets",
    "Add VERCEL_TOKEN secret",
    "..."
  ]
}
```

### 파일 구조

```
api/
├── lib/
│   └── gemini.ts              # Gemini API 클라이언트
└── app/
    └── api/
        └── ai/
            └── analyze-error/
                └── route.ts   # 에러 분석 API 엔드포인트

src/
└── components/
    └── AIErrorAnalyzer.tsx    # AI 에러 분석 UI 컴포넌트
```

## 💡 사용 예시

### 1. 배포 실패 시

1. 배포가 실패하면 ProjectMonitor에 "Get AI Fix Suggestions" 버튼이 표시됩니다
2. 버튼 클릭 시 AI가 에러를 분석합니다
3. 분석 결과가 다이얼로그에 표시됩니다:
   - **Analysis**: 에러 원인 분석
   - **Suggestions**: 우선순위별 수정 제안
   - **Fix Steps**: 단계별 해결 방법

### 2. Redeploy 에러 시

1. Redeploy 중 에러가 발생하면 다이얼로그에 에러 메시지가 표시됩니다
2. 에러 메시지 하단에 "Get AI Fix Suggestions" 버튼이 표시됩니다
3. 버튼 클릭 시 AI가 에러를 분석하고 수정 제안을 제공합니다

## 🔍 분석 기능

### 에러 메시지 분석
- 에러 메시지를 읽고 원인 파악
- 프레임워크 및 배포 타겟 컨텍스트 고려
- 일반적인 해결 방법 제안

### GitHub Actions 로그 분석
- 실제 워크플로우 로그를 다운로드하여 분석
- 구체적인 실패 단계 파악
- 로그 기반 정확한 문제 진단

## 🎨 UI 특징

- **다크 모드**: 기존 다크 테마와 일관성 유지
- **로딩 상태**: AI 분석 중 로딩 스피너 표시
- **에러 처리**: 분석 실패 시 친절한 에러 메시지
- **재분석**: 필요시 재분석 버튼 제공

## 🔒 보안

- API 키는 서버 사이드에서만 사용 (클라이언트에 노출되지 않음)
- 인증된 사용자만 AI 분석 기능 사용 가능
- 에러 메시지 및 로그는 분석 목적으로만 사용

## 📝 주의사항

1. **API 키 보안**: Gemini API 키는 반드시 환경 변수로 관리하고 절대 코드에 포함하지 마세요
2. **비용**: Gemini API 사용 시 비용이 발생할 수 있습니다 (무료 할당량 확인)
3. **속도**: AI 분석은 몇 초가 걸릴 수 있습니다
4. **정확도**: AI 분석은 참고용이며, 실제 해결 방법은 상황에 따라 다를 수 있습니다

## 🚀 향후 개선 계획

- [ ] 코드 패치 자동 생성 기능
- [ ] PR 생성 자동화
- [ ] 이전 에러 패턴 학습
- [ ] 커스텀 프롬프트 설정
- [ ] 분석 결과 저장 및 히스토리

## 📚 참고 자료

- [Google Gemini API 문서](https://ai.google.dev/docs)
- [Gemini API 키 발급](https://makersuite.google.com/app/apikey)

