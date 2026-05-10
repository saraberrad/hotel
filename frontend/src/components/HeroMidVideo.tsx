"use client";

import { HERO_MID_VIDEO_SRC } from "@/config/heroMedia";
import { usePalaceAmbient } from "@/components/PalaceAmbientAudio";
import styles from "@/app/page.module.css";

/**
 * Bandeau vidéo plein cadre (même esprit que le hero du haut) — à placer entre deux sections.
 */
export function HeroMidVideo() {
  const { ambientPlaying, toggleAmbient } = usePalaceAmbient();

  return (
    <section className={styles.heroMid} aria-label="Palace House — immersion">
      <video
        className={styles.heroMidVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src={HERO_MID_VIDEO_SRC} type="video/mp4" />
      </video>
      <div className={styles.heroMidOverlay} aria-hidden />
      <button
        type="button"
        className={`${styles.heroSoundBtn} ${styles.heroMidSoundBtn}`}
        onClick={toggleAmbient}
        aria-pressed={ambientPlaying}
        aria-label={
          ambientPlaying
            ? "Couper l’ambiance musicale classique"
            : "Écouter une ambiance musicale classique"
        }
      >
        <span className={styles.heroSoundIcon} data-on={ambientPlaying} aria-hidden />
        <span className={styles.heroSoundLabel}>{ambientPlaying ? "Silence" : "Écouter"}</span>
      </button>
    </section>
  );
}
