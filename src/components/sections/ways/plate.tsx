import { Img } from "@/components/motion/img";
import { Temple } from "@/components/site/temple";

interface PlateProps {
  photo: string | null;
  name: string;
  out?: boolean;
  sizes?: string;
  className?: string;
}

/** A dish served on a gold-rimmed plate (the Temple mark when there is no photo). */
export function Plate({
  photo,
  name,
  out = false,
  sizes = "400px",
  className = "",
}: PlateProps) {
  return (
    <div
      className={`relative aspect-square rounded-full ${out ? "opacity-60 grayscale" : ""} ${className}`}
      style={{
        background:
          "radial-gradient(circle at 34% 28%, #fffefa 0%, #f3ecdd 42%, #d8cfbb 78%, #b9ae97 100%)",
        boxShadow:
          "inset 0 0 0 1px rgb(255 255 255 / 0.75), inset 0 -0.35em 0.6em rgb(60 40 10 / 0.22), inset 0 0.2em 0.35em rgb(255 255 255 / 0.9)",
      }}
    >
      <span className="absolute inset-[7%] rounded-full border border-gold-deep/70" />
      <span className="absolute inset-[13%] overflow-hidden rounded-full bg-navy-deep shadow-[0_0_0_1px_rgba(120,100,70,0.35)]">
        {photo ? (
          <Img
            src={photo}
            alt={name}
            sizes={sizes}
            className="pointer-events-none scale-110 object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-gold">
            <Temple className="h-[30%]" />
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0.5em_0.9em_rgba(0,0,0,0.5)]" />
      </span>
      <span className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_60%_38%_at_32%_20%,rgb(255_255_255/0.55),transparent_70%)]" />
    </div>
  );
}
