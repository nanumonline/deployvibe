# API 서버 아키텍처 가이드

현재 DeployVibe는 **프론트엔드와 API 서버가 분리된 모노레포 구조**입니다.
이 문서에서는 현재 구조와 통합 옵션을 비교하고, "서버 없이" 사용하는 기본 모드와
"서버를 함께" 사용하는 고급 모드를 어떻게 구분해서 쓸지 설명합니다.

---

## 📊 현재 구조: 분리형 모노레포

```
vibe-deploy-console/
├── src/              # 프론트엔드 (Vite + React) - 포트 9090
├── api/              # API 서버 (Next.js) - 포트 3000
└── package.json      # 루트 패키지 관리
```

### 현재 구조의 장점 ✅

1. **보안 강화**
   - Integration 토큰 복호화가 서버 사이드에서만 처리됨
   - 암호화 키가 브라우저에 노출되지 않음
   - GitHub Secrets 암호화를 서버에서 안전하게 처리

2. **독립적 스케일링**
   - 프론트엔드와 API 서버를 별도로 스케일링 가능
   - API 서버만 확장하여 트래픽 처리 가능

3. **배포 유연성**
   - 프론트엔드: 정적 호스팅 (Vercel, Netlify, Hostinger 등)
   - API 서버: Node.js 호스팅 (VPS, Railway, Render 등)
   - 각각 최적의 환경에 배포 가능

4. **Fallback 지원**
   - API 서버가 없어도 클라이언트 사이드로 동작 가능
   - 개발/테스트 환경에서 간편함

### 현재 구조의 단점 ❌

1. **복잡성 증가**
   - 두 개의 서버를 관리해야 함
   - 개발 시 두 개의 포트를 열어야 함 (`npm run dev:all`)

2. **환경 변수 관리**
   - 프론트엔드와 API 서버 각각 환경 변수 설정 필요
   - `.env.local`과 `api/.env.local` 분리 관리

3. **배포 복잡도**
   - 두 개의 서비스를 별도로 배포해야 함
   - CORS 설정 필요

---

## 🔄 옵션 1: Vite + Express 통합 (단일 서버)

### 구조

```
vibe-deploy-console/
├── src/              # 프론트엔드 (Vite + React)
├── server/          # Express API 서버
│   ├── routes/
│   │   ├── project.ts
│   │   └── ai.ts
│   └── index.ts
└── vite.config.ts   # Vite가 Express와 통합
```

### 구현 방법

**1. Express 서버 추가**

```bash
npm install express cors dotenv
npm install -D @types/express @types/cors
```

**2. `server/index.ts` 생성**

```typescript
import express from 'express';
import cors from 'cors';
import { projectRouter } from './routes/project';
import { aiRouter } from './routes/ai';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.VITE_APP_URL || 'http://localhost:9090',
  credentials: true,
}));

app.use(express.json());

// API 라우트
app.use('/api/project', projectRouter);
app.use('/api/ai', aiRouter);

// 개발 모드에서만 Vite 미들웨어 사용
if (process.env.NODE_ENV === 'development') {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: { middlewareMode: true },
  });
  app.use(vite.ssrLoadModule);
} else {
  // 프로덕션: 정적 파일 서빙
  app.use(express.static('dist'));
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

**3. `vite.config.ts` 수정**

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  // ... 기존 설정
});
```

### 장점 ✅

- **단일 서버**: 하나의 포트로 프론트엔드 + API 모두 제공
- **간단한 배포**: 하나의 서비스만 배포하면 됨
- **환경 변수 통합**: 하나의 `.env.local` 파일로 관리

### 단점 ❌

- **보안 고려 필요**: Express 서버에서 토큰 복호화 로직 구현 필요
- **Vite 통합 복잡도**: 개발/프로덕션 모드 분기 처리 필요
- **Next.js 기능 손실**: Next.js의 자동 라우팅, 최적화 기능 사용 불가

---

## 🔄 옵션 2: Next.js로 완전 통합 (권장하지 않음)

### 구조

```
vibe-deploy-console/
├── app/              # Next.js App Router
│   ├── (dashboard)/  # 프론트엔드 페이지
│   └── api/          # API 라우트
└── package.json
```

### 장점 ✅

- **완전 통합**: 하나의 프레임워크로 모든 것 처리
- **Next.js 최적화**: 자동 코드 스플리팅, SSR/SSG 지원
- **단일 배포**: Vercel 등에서 한 번에 배포

### 단점 ❌

- **대규모 리팩토링 필요**: 현재 Vite + React 구조를 모두 Next.js로 전환
- **Vite 기능 손실**: Vite의 빠른 HMR, 플러그인 생태계 사용 불가
- **현재 코드베이스와 맞지 않음**: 이미 Vite + React로 잘 구성되어 있음

---

## 💡 추천: 현재 구조 유지 (분리형 모노레포)

### 이유

1. **보안이 중요함**
   - Integration 토큰 복호화는 서버 사이드에서만 처리되어야 함
   - 현재 구조가 보안상 가장 안전함

2. **이미 잘 작동함**
   - 현재 구조가 안정적으로 작동 중
   - Fallback 메커니즘으로 유연성 확보

3. **배포 유연성**
   - Hostinger 같은 정적 호스팅에 프론트엔드만 배포 가능
   - API 서버는 필요 시 별도 VPS에 배포

4. **개발 편의성**
   - `npm run dev:all`로 한 번에 실행 가능
   - 각 서버를 독립적으로 개발/테스트 가능

### 개선 제안

현재 구조를 유지하되, 개발 경험을 개선할 수 있습니다:

**1. 개발 스크립트 개선**

```json
// package.json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:frontend\" \"npm run dev:api\"",
    "dev:frontend": "vite",
    "dev:api": "cd api && npm run dev",
    "build": "npm run build:frontend && npm run build:api",
    "build:frontend": "vite build",
    "build:api": "cd api && npm run build"
  }
}
```

**2. 환경 변수 통합 관리**

루트 `.env.local`에서 모든 환경 변수를 관리하고, `api/load-env.js`에서 로드:

```javascript
// api/load-env.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
```

---

## 🎯 결론

### 현재 구조 유지 권장 ✅

- **보안**: Integration 토큰 복호화를 서버 사이드에서 안전하게 처리
- **유연성**: 프론트엔드와 API 서버를 독립적으로 배포 가능
- **안정성**: 이미 검증된 구조

### 통합을 고려해야 하는 경우

다음 조건이 모두 충족되는 경우에만 통합을 고려하세요:

1. ✅ Integration 기능을 사용하지 않음 (토큰 복호화 불필요)
2. ✅ 단일 서버 배포가 필수 요구사항
3. ✅ 보안보다 단순함이 우선순위
4. ✅ 대규모 리팩토링을 감수할 수 있음

---

## 📚 참고 자료

- [프로젝트 구조 가이드](./PROJECT_STRUCTURE.md)
- [API 서버 사용 가이드](../env/API_SERVER_USAGE.md)
- [환경 변수 설정 가이드](../env/API_SERVER_ENV_SETUP.md)

