/**
 * 루트 디렉토리의 .env.local 파일을 로드하는 스크립트
 * Next.js 시작 전에 실행되어 환경 변수를 설정합니다.
 */
const path = require('path');
const dotenv = require('dotenv');

// 루트 디렉토리의 .env.local 파일 경로
const rootEnvPath = path.join(__dirname, '..', '.env.local');

// .env.local 파일 로드
if (require('fs').existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath, override: false });
  console.log('✅ Loaded environment variables from root .env.local');
} else {
  console.warn('⚠️  Root .env.local file not found at:', rootEnvPath);
}
