# DeployVibe 문서 인덱스

DeployVibe (vibe-deploy-console) 프로젝트의 모든 문서를 한 곳에서 찾을 수 있는 인덱스입니다.

## 1. 시작하기 (Getting Started)
- `docs/getting-started/PROJECT_STRUCTURE.md`
- `docs/getting-started/QUICK_START.md`
- `docs/getting-started/API_SERVER_ARCHITECTURE.md` - API 서버 구조 및 통합 옵션 비교

## 2. 배포 (Deployment)
- `docs/deployment/DEPLOYMENT_WORKFLOW_GUIDE.md`
- `docs/deployment/DEPLOYMENT_QUICK_FIX.md`
- `docs/deployment/DEPLOYMENT_SUCCESS_GUIDE.md`
- `docs/deployment/PREVIEW_DEPLOYMENT_GUIDE.md`
- `docs/deployment/HOSTINGER_DEPLOYMENT_GUIDE.md`
- `docs/deployment/HOSTINGER_DNS_SETUP.md` - Hostinger DNS 설정 가이드 (409 에러 해결)
- `docs/deployment/HOSTINGER_SSL_SETUP.md` - Hostinger SSL 인증서 설정 가이드 (ERR_SSL 에러 해결)
- `docs/deployment/LOVABLE_VS_HOSTINGER_DEPLOYMENT.md` - Lovable AI Publish vs Hostinger 배포 비교
- `docs/deployment/MULTIPLE_DEPLOYMENT_GUIDE.md` - Lovable + Hostinger 동시 배포 가이드 (충돌 없음)
- `docs/deployment/COMMIT_DEPLOY_FIX.md`
- `docs/deployment/COMMIT_HISTORY_FEATURE.md`
- `docs/deployment/QUICK_FIX_FEATURE.md`

## 3. 환경 변수 & 설정 (Environment)
- `docs/env/API_ENV_SOLUTION.md`
- `docs/env/API_SERVER_ENV_LOADING.md`
- `docs/env/API_SERVER_ENV_SETUP.md`
- `docs/env/API_SERVER_USAGE.md`
- `docs/env/ENV_UNIFICATION_GUIDE.md`
- `docs/env/ENV_VARIABLES_FIX.md`

## 4. 통합 & 외부 서비스 (Integrations)
- `docs/integrations/SUPABASE_SETUP.md`
- `docs/integrations/GEMINI_API_SETUP.md`
- `docs/integrations/GITHUB_OAUTH_SETUP.md`
- `docs/integrations/GITHUB_REPO_PERMISSIONS.md`
- `docs/integrations/GITHUB_SCOPES_GUIDE.md`
- `docs/integrations/GITHUB_TOKEN_CLARIFICATION.md`
- `docs/integrations/GITHUB_TOKEN_EXPLAINED.md`
- `docs/integrations/VERCEL_CLI_SETUP.md`
- `docs/integrations/VERCEL_TOKEN_SETUP_GUIDE.md`

## 5. 트러블슈팅 (Troubleshooting)
- `docs/troubleshooting/ERROR_FIX_GUIDE.md`
- `docs/troubleshooting/MULTIPLE_ERRORS_FIX.md`
- `docs/troubleshooting/API_404_FALLBACK_GUIDE.md`
- `docs/troubleshooting/API_404_FIX_SUMMARY.md`
- `docs/troubleshooting/NEXT_STEPS_404.md`
- `docs/troubleshooting/HOSTINGER_409_CONFLICT_FIX.md` - Hostinger 409 Conflict 에러 해결
- `docs/troubleshooting/CSP_CONSOLE_FILTER_GUIDE.md`
- `docs/troubleshooting/CSP_WARNING_FIX.md`
- `docs/troubleshooting/GITHUB_TOKEN_TROUBLESHOOTING.md`
- `docs/troubleshooting/VERCEL_TOKEN_ERROR_FIX.md`
- `docs/troubleshooting/AI_ERROR_ANALYSIS_TROUBLESHOOTING.md`

## 6. 디자인 & 기능 설계 (Design & Features)
- `docs/design/DESIGN_SYSTEM.md`
- `docs/design/LOGIN_LOGOUT_IMPROVEMENTS.md`
- `docs/design/AI_ERROR_ANALYSIS.md`
- `docs/design/WIZARD_API_MIGRATION.md`
- `docs/design/T1.md`  <!-- xAI 관련 메모 (필요 시 정리 예정) -->

---

### 문서 사용 가이드
- **배포 관련**으로 막히면: 2번 *배포*와 5번 *트러블슈팅*을 함께 참고하세요.
- **환경 변수/설정** 문제는: 3번 *환경 변수 & 설정*.
- **GitHub / Vercel / Supabase / Gemini** 연동은: 4번 *통합 & 외부 서비스*.
- **UI/흐름/기능 설계**는: 6번 *디자인 & 기능 설계*를 보면 됩니다.

문서는 필요에 따라 계속 추가/보강될 예정이며, 새로운 문서를 만들 때는 위 카테고리 중 하나에 배치하면 됩니다.
