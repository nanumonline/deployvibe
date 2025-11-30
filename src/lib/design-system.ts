/**
 * DeployVibe Design System
 * 
 * 이 파일은 프로젝트 전체에서 사용되는 디자인 토큰과 스타일 가이드를 제공합니다.
 * 일관된 UI/UX를 유지하기 위해 이 가이드를 참조하세요.
 */

// 색상 토큰
export const colors = {
  background: {
    page: "bg-[#09090B]",
    surface: "bg-zinc-900",
    surfaceDark: "bg-zinc-950",
    terminal: "bg-[#0c0c0e]",
  },
  accents: {
    primaryGradient: "from-blue-600 to-purple-600",
    primaryGradientHover: "from-blue-500 to-purple-500",
    glow: "shadow-purple-900/20",
  },
  status: {
    success: {
      text: "text-green-500",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    process: {
      text: "text-yellow-500",
      bg: "bg-yellow-500/20",
      border: "border-yellow-500/20",
    },
    error: {
      text: "text-red-500",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
  },
  text: {
    primary: "text-zinc-100",
    secondary: "text-zinc-400",
    muted: "text-zinc-500",
    code: "text-zinc-300",
  },
} as const;

// 테두리 스타일
export const borders = {
  default: "border border-zinc-800",
  active: "border-purple-500/50",
  hover: "hover:border-purple-500/50",
} as const;

// 글래스모피즘 효과
export const glassmorphism = {
  base: "backdrop-blur-md bg-zinc-900/50 border border-zinc-800",
  header: "bg-[#09090B]/80 backdrop-blur",
} as const;

// 버튼 스타일
export const buttonStyles = {
  primary: "bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-purple-900/20",
  primaryPurple: "bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-900/20",
  outline: "border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300",
} as const;

// 카드 스타일
export const cardStyles = {
  base: "bg-zinc-900 border-zinc-800",
  hover: "hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/10",
  interactive: "bg-zinc-900 border-zinc-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/10 cursor-pointer",
} as const;

// 터미널 스타일
export const terminalStyles = {
  container: "bg-[#0c0c0e] font-mono text-sm",
  command: "text-purple-400",
  info: "text-zinc-400",
  success: "text-green-400",
  error: "text-red-400",
} as const;

// 입력 필드 스타일
export const inputStyles = {
  base: "bg-zinc-950 border-zinc-800 text-zinc-300",
  focus: "focus-visible:ring-purple-500/50 focus-visible:border-purple-500",
  placeholder: "placeholder:text-zinc-600",
} as const;

// 네비게이션 스타일
export const navigationStyles = {
  link: {
    inactive: "text-zinc-400",
    active: "text-white",
    hover: "hover:text-white",
  },
} as const;

// 간격 (Spacing)
export const spacing = {
  relaxed: {
    padding: "p-6 p-8",
    gap: "gap-6",
  },
} as const;

// 그리드 레이아웃
export const gridLayout = {
  responsive: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
} as const;

// Z-Index 레이어
export const zIndex = {
  base: "z-0",
  content: "z-10",
  sticky: "z-50",
  overlay: "z-100",
} as const;

// 애니메이션 유틸리티
export const animations = {
  pageTransition: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
  },
  stagger: {
    container: {
      initial: "hidden",
      animate: "show",
    },
    item: {
      hidden: { opacity: 0, y: 10 },
      show: { opacity: 1, y: 0 },
    },
  },
  hover: {
    scale: "hover:scale-[1.02] transition-transform",
    pulse: "animate-pulse",
  },
} as const;

/**
 * 상태별 배지 스타일을 반환합니다.
 */
export function getStatusBadgeStyles(status: "deployed" | "deploying" | "failed" | "pending") {
  switch (status) {
    case "deployed":
      return "bg-green-500/20 text-green-500 border-green-500/50";
    case "deploying":
      return "bg-yellow-500/20 text-yellow-500 border-yellow-500/50";
    case "failed":
      return "bg-red-500/20 text-red-500 border-red-500/50";
    case "pending":
    default:
      return "bg-zinc-500/20 text-zinc-500 border-zinc-500/50";
  }
}

/**
 * 상태별 텍스트 색상을 반환합니다.
 */
export function getStatusTextColor(status: "deployed" | "deploying" | "failed" | "pending") {
  switch (status) {
    case "deployed":
      return colors.status.success.text;
    case "deploying":
      return colors.status.process.text;
    case "failed":
      return colors.status.error.text;
    case "pending":
    default:
      return colors.text.muted;
  }
}

