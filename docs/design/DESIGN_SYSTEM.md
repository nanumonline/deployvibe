# DeployVibe Design System

## 개요

DeployVibe Design System은 개발자 중심의 다크 테마와 글래스모피즘 효과를 활용한 일관된 UI/UX를 제공합니다.

**핵심 철학:**
- Developer-First: 개발자 경험을 최우선으로 고려
- Dark & Glass: 다크 테마와 글래스모피즘 효과
- Neon Vibe: 네온 느낌의 액센트 컬러
- Transparency: 시스템 상태의 투명한 표시

## 빠른 참조

### 색상 토큰

```typescript
import { colors } from "@/lib/design-system";

// 배경
colors.background.page      // bg-[#09090B]
colors.background.surface   // bg-zinc-900
colors.background.terminal  // bg-[#0c0c0e]

// 상태
colors.status.success.text  // text-green-500
colors.status.process.text  // text-yellow-500
colors.status.error.text    // text-red-500
```

### 버튼 스타일

```typescript
import { buttonStyles } from "@/lib/design-system";

// Primary CTA 버튼
<Button className={buttonStyles.primary}>
  Deploy
</Button>

// Purple 버튼
<Button className={buttonStyles.primaryPurple}>
  New Project
</Button>
```

### 카드 스타일

```typescript
import { cardStyles } from "@/lib/design-system";

<Card className={`${cardStyles.base} ${cardStyles.hover}`}>
  {/* 내용 */}
</Card>
```

### 상태 배지

```typescript
import { getStatusBadgeStyles } from "@/lib/design-system";

<Badge className={getStatusBadgeStyles("deployed")}>
  Deployed
</Badge>
```

## 디자인 원칙

### 1. Primary Action (CTA)

**사용 위치:** 가장 중요한 다음 단계 버튼

```tsx
<Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-purple-900/20">
  Deploy 🚀
</Button>
```

### 2. Data Display (Project List)

**사용 위치:** 프로젝트 카드, 데이터 목록

```tsx
<Card className="bg-zinc-900 border-zinc-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/10">
  {/* Header (Title+Badge) -> Content (Meta info) -> Footer (Link arrow) */}
</Card>
```

### 3. System Feedback (Logs)

**사용 위치:** 터미널 로그, 빌드 상태

```tsx
<div className="bg-[#0c0c0e] font-mono text-sm p-6">
  <div className="text-purple-400">➜ Command</div>
  <div className="text-green-400">✔ Success</div>
  <div className="text-red-400">✖ Error</div>
</div>
```

### 4. Navigation

**사용 위치:** 사이드바, 헤더

```tsx
<nav className="bg-[#09090B]/80 backdrop-blur border-r border-zinc-800">
  <Link className="text-zinc-400 hover:text-white">Dashboard</Link>
</nav>
```

### 5. Input & Forms

**사용 위치:** 입력 필드, 폼

```tsx
<Input 
  className="bg-zinc-950 border-zinc-800 focus-visible:ring-purple-500/50 focus-visible:border-purple-500 placeholder:text-zinc-600"
/>
```

## 레이아웃 원칙

### 간격 (Spacing)
- 여유로운 간격 사용: `p-6`, `p-8`, `gap-6`
- 논리적 그룹을 공백으로 구분

### 그리드
- 반응형: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

### Z-Index
- Base: `z-0` (배경 효과)
- Content: `z-10` (메인 UI)
- Sticky: `z-50` (헤더)
- Overlay: `z-100` (모달, 토스트)

## 애니메이션 원칙

### 페이지 전환
```tsx
import { motion } from "framer-motion";
import { animations } from "@/lib/design-system";

<motion.div
  initial={animations.pageTransition.initial}
  animate={animations.pageTransition.animate}
  transition={animations.pageTransition.transition}
>
  {/* 내용 */}
</motion.div>
```

### 리스트 아이템
- Staggered entrance (0.1s delay per item)

### 마이크로 인터랙션
- 카드 호버: `scale-[1.02]`
- 로딩 상태: `animate-pulse`

## 파일 구조

```
design-system.json          # 전체 디자인 시스템 정의 (JSON)
src/lib/design-system.ts    # TypeScript 유틸리티 및 토큰
DESIGN_SYSTEM.md           # 이 문서
```

## 사용 방법

1. **직접 토큰 사용:**
   ```tsx
   import { colors, buttonStyles } from "@/lib/design-system";
   
   <div className={colors.background.page}>
     <Button className={buttonStyles.primary}>Click</Button>
   </div>
   ```

2. **유틸리티 함수 사용:**
   ```tsx
   import { getStatusBadgeStyles } from "@/lib/design-system";
   
   <Badge className={getStatusBadgeStyles(status)}>
     {status}
   </Badge>
   ```

3. **JSON 참조:**
   ```tsx
   import designSystem from "@/design-system.json";
   // 전체 디자인 시스템 정의 참조
   ```

## 업데이트 가이드

디자인 시스템을 업데이트할 때:

1. `design-system.json` 수정
2. `src/lib/design-system.ts` 동기화
3. 이 문서 업데이트
4. 변경사항을 팀에 공유

---

**버전:** 1.0.0  
**마지막 업데이트:** 2025-01-04

