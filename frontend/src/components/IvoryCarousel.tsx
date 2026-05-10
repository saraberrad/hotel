"use client";

import { useEffect, useState } from "react";
import { EditorialImage } from "@/components/EditorialImage";
import type { IvorySlide } from "@/config/heroMedia";
import styles from "@/app/page.module.css";

/** Défilement automatique continu (pause uniquement si l’onglet est en arrière-plan). */
const AUTO_MS = 3200;
const MQ_WIDE = "(min-width: 720px)";

type Props = {
  slides: readonly IvorySlide[];
};

export function IvoryCarousel({ slides }: Props) {
  const len = slides.length;
  const [idx, setIdx] = useState(0);
  const [tabHidden, setTabHidden] = useState(false);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MQ_WIDE);
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const triptychMode = isWide && len >= 3;
  const maxIdx = triptychMode ? Math.max(0, len - 3) : Math.max(0, len - 1);

  useEffect(() => {
    setIdx((i) => Math.min(i, maxIdx));
  }, [maxIdx]);

  useEffect(() => {
    if (tabHidden || len <= 1 || maxIdx < 1) return;
    const t = window.setInterval(() => {
      setIdx((i) => (i >= maxIdx ? 0 : i + 1));
    }, AUTO_MS);
    return () => window.clearInterval(t);
  }, [len, tabHidden, maxIdx]);

  const dotCount = triptychMode ? Math.max(1, len - 2) : len;

  return (
    <div
      className={styles.ivoryCarousel}
      role="region"
      aria-roledescription="carrousel"
      aria-label="Visuels Palace House"
    >
      <div className={styles.ivoryCarouselVisual}>
        {triptychMode ? (
          <div className={styles.ivoryTriptychRow}>
            {[0, 1, 2].map((col) => {
              const si = idx + col;
              if (si >= len) return null;
              const slide = slides[si];
              const middle = col === 1;
              return (
                <div
                  key={`${idx}-${slide.id}`}
                  className={middle ? styles.ivoryTriptychPanelCenter : styles.ivoryTriptychPanelSide}
                >
                  <div className={middle ? styles.ivoryTriptychFrameCenter : styles.ivoryTriptychFrameSide}>
                    <EditorialImage
                      variant="card"
                      src={slide.src}
                      alt={`Palace House — ${si + 1} / ${len}`}
                      sizes="(max-width: 1100px) 33vw, 360px"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={styles.ivoryCarouselSlides}>
            <div className={styles.ivoryCarouselSlideLayer} data-active="true">
              <div className={styles.ivoryCarouselFrame}>
                <EditorialImage
                  variant="card"
                  src={slides[idx]?.src ?? slides[0].src}
                  alt={`Palace House — ${idx + 1} / ${len}`}
                  sizes="(max-width: 719px) 92vw, 380px"
                />
              </div>
            </div>
          </div>
        )}

        <div className={styles.ivoryCarouselFilmstrip}>
          {Array.from({ length: dotCount }, (_, i) => (
            <button
              key={i}
              type="button"
              className={styles.ivoryCarouselThumbBtn}
              data-active={idx === i}
              onClick={() => setIdx(Math.min(i, maxIdx))}
              aria-label={
                triptychMode
                  ? `Afficher les photos ${i + 1}, ${i + 2}, ${i + 3}`
                  : `Photographie ${i + 1} sur ${len}`
              }
              aria-current={idx === i ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
