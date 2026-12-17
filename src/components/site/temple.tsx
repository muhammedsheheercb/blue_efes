interface TempleProps {
  className?: string;
  title?: string;
}

/** The Blue Efes temple mark, drawn in `currentColor` through a PNG mask. */
export function Temple({ className = "", title }: TempleProps) {
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: role is "img" whenever a label is set
    <span
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={!title || undefined}
      className={`inline-block aspect-[670/415] bg-current ${className}`}
      style={{
        WebkitMaskImage: "url(/brand/temple-mask.png)",
        maskImage: "url(/brand/temple-mask.png)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}
