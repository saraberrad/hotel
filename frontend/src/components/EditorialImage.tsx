"use client";

import styles from "@/app/page.module.css";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /**
   * `editorial` : Ken Burns quand `.reveal` devient visible.
   * `card` : zoom au survol (cadre fixe).
   * `natural` : ratio intrinsèque de la photo, sans recadrage (`cover`).
   */
  variant?: "editorial" | "card" | "natural";
};

/**
 * Images éditoriales en `<img>` natif pour éviter les crashs Next/Image (`removeChild` sur null)
 * avec Strict Mode / démontage rapide. Les URLs Unsplash sont déjà servies en grande largeur.
 */
export function EditorialImage({
  src,
  alt,
  sizes,
  priority,
  className,
  imgClassName,
  variant = "editorial",
}: Props) {
  const burn = variant === "editorial" ? styles.editorialImgBurn : "";
  const wrapClass = variant === "natural" ? styles.editorialImgWrapNatural : styles.editorialImgWrap;
  const imgNatural = variant === "natural" ? styles.editorialImgNatural : "";
  return (
    <div className={`${wrapClass} ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={`${styles.editorialImg} ${imgNatural} ${burn} ${imgClassName ?? ""}`}
      />
    </div>
  );
}
