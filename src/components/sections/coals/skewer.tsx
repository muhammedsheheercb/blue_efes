export function Skewer() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[38%] flex items-center"
    >
      <span className="-ml-2 size-5 shrink-0 rounded-full border-2 border-gold" />
      <span className="h-[3px] flex-1 bg-linear-to-r from-gold via-gold-deep to-gold/0" />
    </div>
  );
}
