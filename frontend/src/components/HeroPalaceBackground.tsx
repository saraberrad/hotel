"use client";

import { useEffect, useRef, useState } from "react";
import {
  HERO_LOCAL_GALLERY_STEMS,
  HERO_LOCAL_HD_FILENAME,
  HERO_REMOTE_SLIDES,
  HERO_REMOTE_VIDEO_FALLBACK,
  HERO_REMOTE_VIDEO_HD,
  HERO_REMOTE_VIDEO_HD_2,
  HERO_SLOT_COUNT,
  HERO_VIDEO_CACHE_QUERY,
  SLIDE_EXTENSIONS,
  mediaPathsForStem,
} from "@/config/heroMedia";
import { usePalaceAmbient } from "@/components/PalaceAmbientAudio";
import styles from "@/app/page.module.css";

const SLIDE_INTERVAL_MS = 9000;
const HERO_VIDEO_LOCAL_HD = `/media/${HERO_LOCAL_HD_FILENAME}${HERO_VIDEO_CACHE_QUERY}`;
const HERO_VIDEO_LOCAL = `/media/hero.mp4${HERO_VIDEO_CACHE_QUERY}`;

/** Fichiers HD lourds : laisse le temps au premier frame / au décodage. */
const VIDEO_PROBE_MS = 28000;

function checkImageLoads(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

/** Teste si une URL vidéo est lisible (`canplay` ou `loadeddata`, selon le navigateur). */
function checkVideoLoads(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.muted = true;
    v.preload = "auto";
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      v.removeAttribute("src");
      v.load();
      resolve(ok);
    };
    const timeout = window.setTimeout(() => finish(false), VIDEO_PROBE_MS);
    const onReady = () => finish(true);
    v.addEventListener("loadeddata", onReady, { once: true });
    v.addEventListener("canplay", onReady, { once: true });
    v.addEventListener("error", () => finish(false), { once: true });
    v.src = src;
  });
}

async function resolveFirstWorkingVideoSource(sources: readonly string[]): Promise<string | null> {
  for (const src of sources) {
    if (await checkVideoLoads(src)) return src;
  }
  return null;
}

async function resolveSlideForSlot(slotIndex: number): Promise<string | null> {
  const id = String(slotIndex).padStart(2, "0");
  for (const ext of SLIDE_EXTENSIONS) {
    const local = `/media/slide-${id}.${ext}`;
    if (await checkImageLoads(local)) return local;
  }
  const remote = HERO_REMOTE_SLIDES[slotIndex - 1];
  if (remote && (await checkImageLoads(remote))) return remote;
  return null;
}

async function resolveAllSlides(): Promise<string[]> {
  const found: string[] = [];
  for (let i = 1; i <= HERO_SLOT_COUNT; i++) {
    const url = await resolveSlideForSlot(i);
    if (url) found.push(url);
  }
  return found;
}

/** Galerie `1` … `9` dans `public/media/` (extensions multiples). */
async function resolveGallerySlides(): Promise<string[]> {
  const found: string[] = [];
  for (const stem of HERO_LOCAL_GALLERY_STEMS) {
    for (const src of mediaPathsForStem(stem)) {
      if (await checkImageLoads(src)) {
        found.push(src);
        break;
      }
    }
  }
  return found;
}

type HeroMode = "loading" | "video" | "slides" | "fallback";

const VIDEO_CHAIN: readonly string[] = [
  HERO_VIDEO_LOCAL_HD,
  HERO_REMOTE_VIDEO_HD,
  HERO_REMOTE_VIDEO_HD_2,
  HERO_VIDEO_LOCAL,
  HERO_REMOTE_VIDEO_FALLBACK,
];

/**
 * Priorité : vidéo HD (local puis flux 1080p) → diaporama (slides locales + Unsplash) → dégradé.
 * Son : démarrage muet (autoplay navigateur) ; bouton pour activer / couper le son.
 */
export function HeroPalaceBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<HeroMode>("loading");
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [slides, setSlides] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const { ambientPlaying, toggleAmbient } = usePalaceAmbient();

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const videoUrl = await resolveFirstWorkingVideoSource(VIDEO_CHAIN);
      if (cancelled) return;

      if (videoUrl) {
        setVideoSrc(videoUrl);
        setMode("video");
        return;
      }

      let slideList = await resolveGallerySlides();
      if (slideList.length === 0) {
        slideList = await resolveAllSlides();
      }
      if (cancelled) return;

      if (slideList.length > 0) {
        setSlides(slideList);
        setMode("slides");
      } else {
        setMode("fallback");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (mode !== "slides" || slides.length <= 1) return;
    const t = window.setInterval(() => {
      setActive((a) => (a + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(t);
  }, [mode, slides.length]);

  useEffect(() => {
    if (slides.length > 0) setActive(0);
  }, [slides.length]);

  if (mode === "loading") {
    return <div className={styles.heroLoading} aria-hidden />;
  }

  if (mode === "video" && videoSrc) {
    return (
      <>
        <video
          ref={videoRef}
          key={videoSrc}
          className={styles.heroVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        <button
          type="button"
          className={styles.heroSoundBtn}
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
      </>
    );
  }

  if (mode === "slides" && slides.length > 0) {
    return (
      <div className={styles.heroSlides} aria-hidden>
        <div className={styles.heroSlidesBreathe}>
          {slides.map((src, i) => (
            <div key={`${src}-${i}`} className={styles.heroSlideLayer} data-active={i === active}>
              <div className={styles.heroSlideImgWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element — évite crash optimiseur Next (removeChild) */}
                <img
                  className={styles.heroSlideImg}
                  src={src}
                  alt=""
                  sizes="100vw"
                  loading={i < 2 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return <div className={styles.heroFallback} aria-hidden />;
}
