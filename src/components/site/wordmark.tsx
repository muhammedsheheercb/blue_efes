import Image from "next/image";

const HEIGHTS = {
  sm: "h-9",
  nav: "h-[4.25rem] sm:h-20 md:h-[6.5rem]",
  md: "h-12",
  lg: "h-20",
  xl: "h-32 sm:h-44",
} as const;

const SIZES = {
  xl: "320px",
  nav: "200px",
  lg: "140px",
  md: "100px",
  sm: "100px",
} as const;

interface WordmarkProps {
  className?: string;
  size?: keyof typeof HEIGHTS;
  priority?: boolean;
}

export function Wordmark({
  className = "",
  size = "md",
  priority = false,
}: WordmarkProps) {
  return (
    <Image
      src="/brand/blue-efes-sign@1400.png"
      alt="Blue Efes"
      width={1400}
      height={924}
      priority={priority}
      sizes={SIZES[size]}
      className={`${HEIGHTS[size]} w-auto select-none ${className}`}
    />
  );
}
