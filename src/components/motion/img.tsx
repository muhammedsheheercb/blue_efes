import Image from "next/image";

interface ImgProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/** Fill-mode image: optimised via next/image for local assets. */
export function Img({
  src,
  alt,
  className,
  sizes = "100vw",
  priority,
}: ImgProps) {
  if (src.startsWith("/")) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }
  return (
    // biome-ignore lint/performance/noImgElement: remote images outside next/image config
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`absolute inset-0 h-full w-full ${className ?? ""}`}
    />
  );
}
