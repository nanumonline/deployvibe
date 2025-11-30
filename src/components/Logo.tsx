import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo = ({ className, size = 200 }: LogoProps) => {
  // 고유한 ID 생성 (여러 인스턴스에서 충돌 방지)
  const gradientId = `vibeGradient-${size}`;
  const glowId = `glow-${size}`;
  const pathId = `vibePath-${size}`;
  const circleId = `vibeCircle-${size}`;

  // V 전체 경로 (왼쪽 아래 → 중간 아래 → 오른쪽 위)
  const fullPath = "M60 70 L100 150 L160 50";
  
  // 경로 길이 계산 (대략적인 값)
  const pathLength = 180;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
    >
      <rect width="200" height="200" rx="40" fill="#09090B" />
      
      <defs>
        <linearGradient id={gradientId} x1="40" y1="160" x2="160" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <path id={pathId} d={fullPath} fill="none" />
      </defs>

      <g filter={`url(#${glowId})`}>
        {/* V 경로 - 그려지는 애니메이션 */}
        <path
          d={fullPath}
          stroke={`url(#${gradientId})`}
          strokeWidth="20"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={pathLength}
          strokeDashoffset={pathLength}
        >
          <animate
            attributeName="stroke-dashoffset"
            from={pathLength}
            to="0"
            dur="2s"
            repeatCount="indefinite"
            fill="freeze"
          />
        </path>
        
        {/* 빛나는 흰색 점 - 경로를 따라 이동 */}
        <circle r="10" fill="#FFFFFF" opacity="0.9">
          <animateMotion
            dur="2s"
            repeatCount="indefinite"
            fill="freeze"
          >
            <mpath href={`#${pathId}`} />
          </animateMotion>
          {/* 점의 크기 펄스 효과 */}
          <animate
            attributeName="r"
            values="8;12;8"
            dur="1s"
            repeatCount="indefinite"
          />
          {/* 점의 밝기 효과 */}
          <animate
            attributeName="opacity"
            values="0.7;1;0.7"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
};

