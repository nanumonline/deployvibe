/** @type {import('next').NextConfig} */
const path = require('path');

// dotenv를 사용하여 루트 디렉토리의 .env.local 파일 로드
// Next.js는 기본적으로 자신의 디렉토리(api/)에서만 .env 파일을 찾으므로
// 상위 디렉토리의 .env.local을 명시적으로 로드
try {
  const rootEnvPath = path.join(__dirname, '..', '.env.local');
  require('dotenv').config({ path: rootEnvPath });
  console.log('✅ Loaded environment variables from root .env.local');
} catch (error) {
  console.warn('⚠️  Could not load root .env.local:', error.message);
}

const nextConfig = {
  async headers() {
    // CORS를 위한 origin 설정 (환경 변수에서 가져오거나 기본값 사용)
    const allowedOrigin = process.env.VITE_APP_URL || "http://localhost:9090";
    
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          {
            key: "Access-Control-Allow-Origin",
            value: allowedOrigin,
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,DELETE,PATCH,POST,PUT,OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

