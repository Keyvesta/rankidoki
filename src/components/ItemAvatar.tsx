import { hueFrom, initials } from "@/lib/utils";

/** Image d'un élément, ou pastille colorée avec initiales si pas d'image. */
/** `responsive` : la taille vient des classes CSS (className) au lieu de `size`. */
export function ItemAvatar({ name, src, size = 48, className = "", responsive = false }: { name: string; src?: string | null; size?: number; className?: string; responsive?: boolean }) {
  const dim = responsive ? undefined : { width: size, height: size };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} width={size} height={size} loading="lazy" className={`shrink-0 rounded-xl object-cover ${className}`} style={dim} />;
  }
  const h = hueFrom(name);
  return (
    <div
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-xl font-black text-white ${responsive ? "text-3xl sm:text-5xl" : ""} ${className}`}
      style={{ ...dim, fontSize: responsive ? undefined : size * 0.36, background: `linear-gradient(135deg, hsl(${h} 70% 55%), hsl(${(h + 40) % 360} 70% 40%))` }}
    >
      {initials(name)}
    </div>
  );
}
