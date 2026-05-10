"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";
import { EditorialImage } from "@/components/EditorialImage";
import { IvoryCarousel } from "@/components/IvoryCarousel";
import { HeroMidVideo } from "@/components/HeroMidVideo";
import { HeroPalaceBackground } from "@/components/HeroPalaceBackground";
import { PalaceAmbientProvider } from "@/components/PalaceAmbientAudio";
import { PalaceHouseMenu } from "@/components/PalaceHouseMenu";
import {
  EDITORIAL_CARDS,
  EDITORIAL_FINALE,
  EDITORIAL_IVORY_SLIDES,
  EDITORIAL_SPLITS,
} from "@/config/heroMedia";
import { getPostLoginRedirectPath, getStoredRoles, getStoredToken } from "@/lib/api";
import styles from "./page.module.css";

export default function HomePage() {
  const router = useRouter();
  const palaceRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [revealed, setRevealed] = useState(() => new Set<string>());

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    startTransition(() => {
      router.replace(getPostLoginRedirectPath(getStoredRoles() ?? []));
    });
  }, [router]);

  useEffect(() => {
    const root = palaceRef.current;
    if (!root) return;
    const els = root.querySelectorAll<HTMLElement>("[data-reveal-key]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const key = e.target.getAttribute("data-reveal-key");
          if (!key) continue;
          setRevealed((prev) => {
            if (prev.has(key)) return prev;
            const next = new Set(prev);
            next.add(key);
            return next;
          });
        }
      },
      { rootMargin: "-8% 0px -8% 0px", threshold: 0.05 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scrollToDiscover = () => {
    document.getElementById("decouvrir")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <PalaceAmbientProvider>
    <div ref={palaceRef} className={styles.palace}>
      <PalaceHouseMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <section className={styles.hero}>
        <HeroPalaceBackground />
        <div className={styles.heroOverlay} aria-hidden />

        <header className={styles.heroNav}>
          <button
            type="button"
            className={styles.navMenuTrigger}
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "palace-menu" : undefined}
          >
            <span className={styles.navMenuLabel}>Menu</span>
            <span className={styles.navHamburger} aria-hidden>
              <span />
              <span />
              <span />
            </span>
          </button>

          <nav className={styles.heroNavRight} aria-label="Actions">
            <details className={styles.navLang}>
              <summary>Langues</summary>
              <ul className={styles.navLangList}>
                <li>
                  <button type="button" className={styles.navLangBtn}>
                    Français
                  </button>
                </li>
                <li>
                  <button type="button" className={styles.navLangBtn}>
                    English
                  </button>
                </li>
              </ul>
            </details>
            <Link href="#journal" className={styles.navMag}>
              Le journal
            </Link>
            <Link href="/login" className={styles.navReserve}>
              Réserver
            </Link>
          </nav>
        </header>

        <div className={styles.heroContent}>
          <div className={styles.heroLockup}>
            <div className={styles.heroCrest} aria-hidden>
              <svg viewBox="0 0 120 72" className={styles.heroCrestSvg} fill="none">
                <path
                  className={styles.heroCrestStroke}
                  d="M60 8 L108 28 L108 52 L60 64 L12 52 L12 28 Z"
                  stroke="rgba(253,252,251,0.85)"
                  strokeWidth="0.75"
                />
                <path
                  className={styles.heroCrestStroke}
                  d="M60 20 L92 34 L92 48 L60 56 L28 48 L28 34 Z"
                  stroke="rgba(253,252,251,0.45)"
                  strokeWidth="0.5"
                />
              </svg>
            </div>
            <h1 className={styles.heroBrand}>
              <span className={styles.heroBrandMain}>Palace House</span>
              <span className={styles.heroBrandSub}>Marrakech</span>
            </h1>
            <p className={styles.heroTagline}>Bienvenue au cœur de notre légende</p>
          </div>
          <p className={styles.heroLead}>
            Une maison où la lumière, la matière et le temps ralenti composent chaque séjour — et où votre équipe donne
            le tempo, dans le silence du luxe.
          </p>
          <div className={styles.heroCtas}>
            <button type="button" className={styles.btnDiscover} onClick={scrollToDiscover}>
              Découvrir
            </button>
            <Link href="/login" className={styles.btnPrimary}>
              Réserver
            </Link>
          </div>
        </div>

        <div className={styles.scrollHint} aria-hidden title="Défiler" />
      </section>

      <section id="decouvrir" className={styles.sectionIvory}>
        <div
          data-reveal-key="decouvrir-intro"
          className={`${styles.sectionInner} ${styles.reveal} ${revealed.has("decouvrir-intro") ? styles.visible : ""}`}
        >
          <p className={styles.sectionLabel}>L&apos;art de la maison</p>
          <h2 className={styles.sectionTitle}>Chaque détail raconte une histoire</h2>
          <p className={styles.sectionText}>
            Du premier rayon sur la colonnade au dernier geste en réception, Palace House rassemble ce qui fait qu’un
            palace reste une promesse : calme, précision, mémoire du lieu — pour vos équipes comme pour vos hôtes.
          </p>
        </div>
        <div
          data-reveal-key="ivory-carousel"
          className={`${styles.ivoryCarouselReveal} ${styles.reveal} ${revealed.has("ivory-carousel") ? styles.visible : ""}`}
        >
          <IvoryCarousel slides={EDITORIAL_IVORY_SLIDES} />
        </div>
      </section>

      <div className={styles.sectionHairline} aria-hidden />

      <HeroMidVideo />

      <div className={styles.sectionHairline} aria-hidden />

      {EDITORIAL_SPLITS.map((block, idx) => (
        <section
          key={block.id}
          id={block.id === "journal" ? "journal" : block.id}
          className={`${styles.sectionSplit} ${block.reverse ? styles.sectionSplitReverse : ""}`}
        >
          <div
            data-reveal-key={`split-${block.id}-photo`}
            className={`${styles.splitPhotoColumn} ${styles.reveal} ${revealed.has(`split-${block.id}-photo`) ? styles.visible : ""}`}
          >
            <div className={styles.editorialPortrait}>
              <EditorialImage
                variant="natural"
                src={block.imageSrc}
                alt={`Palace House — ${block.title}`}
                sizes="(max-width: 900px) 100vw, 42vw"
                priority={idx === 0}
              />
            </div>
          </div>
          <div
            data-reveal-key={`split-${block.id}-content`}
            className={`${styles.splitContent} ${styles.reveal} ${styles.revealDelay} ${revealed.has(`split-${block.id}-content`) ? styles.visible : ""}`}
          >
            <p className={styles.splitEyebrow}>{block.eyebrow}</p>
            <h2 className={styles.splitTitle}>{block.title}</h2>
            <p className={styles.splitText}>{block.body}</p>
            <Link href={block.linkHref} className={styles.splitLink}>
              {block.linkLabel}
              <span className={styles.splitArrow} aria-hidden />
            </Link>
          </div>
        </section>
      ))}

      <section className={styles.sectionSand}>
        <div className={styles.sectionSandRibbon} aria-hidden />
        <div className={styles.sectionSandHead}>
          <p
            data-reveal-key="sand-label"
            className={`${styles.sectionLabel} ${styles.reveal} ${revealed.has("sand-label") ? styles.visible : ""}`}
          >
            Au service de l&apos;instant
          </p>
          <h2
            data-reveal-key="sand-title"
            className={`${styles.sectionTitle} ${styles.sectionSandTitle} ${styles.reveal} ${styles.revealDelay} ${revealed.has("sand-title") ? styles.visible : ""}`}
          >
            Trois piliers, une même exigence
          </h2>
        </div>
        <div className={styles.grid}>
          {EDITORIAL_CARDS.map((card, i) => (
            <article
              key={card.title}
              data-reveal-key={`card-${i}`}
              className={`${styles.cardLux} ${styles.cardLuxPhoto} ${styles.reveal} ${revealed.has(`card-${i}`) ? styles.visible : ""}`}
            >
              <div className={styles.cardPhotoTop}>
                <EditorialImage
                  variant="natural"
                  src={card.imageSrc}
                  alt={`Palace House — ${card.title}`}
                  sizes="(max-width: 719px) 100vw, 33vw"
                />
              </div>
              <div className={styles.cardBody}>
                <span className={styles.cardIndex}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.sectionFinale} aria-labelledby="finale-title">
        <div className={styles.finaleMedia} aria-hidden>
          <EditorialImage
            variant="natural"
            src={EDITORIAL_FINALE.imageSrc}
            alt={`Palace House — ${EDITORIAL_FINALE.title}`}
            sizes="100vw"
            className={styles.finaleImgWrap}
            imgClassName={styles.finaleImg}
          />
        </div>
        <div className={styles.finaleScrim} aria-hidden />
        <div
          data-reveal-key="finale"
          className={`${styles.finaleContent} ${styles.reveal} ${revealed.has("finale") ? styles.visible : ""}`}
        >
          <p className={styles.finaleEyebrow}>{EDITORIAL_FINALE.eyebrow}</p>
          <h2 id="finale-title" className={styles.finaleTitle}>
            {EDITORIAL_FINALE.title}
          </h2>
          <p className={styles.finaleTagline}>{EDITORIAL_FINALE.tagline}</p>
        </div>
      </section>

      <footer className={styles.footerPalace}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <p className={styles.footerTitle}>Palace House</p>
            <p className={styles.footerSub}>Marrakech</p>
          </div>
          <div className={styles.footerCol}>
            <p className={styles.footerHeading}>Maison</p>
            <Link href="/rooms">Chambres</Link>
            <Link href="/bookings">Réservations</Link>
            <Link href="/stays">Séjours</Link>
          </div>
          <div className={styles.footerCol}>
            <p className={styles.footerHeading}>Accès</p>
            <Link href="/login">Connexion</Link>
            <Link href="/dashboard">Espace professionnel</Link>
          </div>
          <div className={styles.footerCol}>
            <p className={styles.footerHeading}>Atmosphère</p>
            <p className={styles.footerNote}>
              Les films d’accueil restent silencieux pour préserver le geste du palace ; le bouton « Écouter » déploie
              une ambiance musicale classique, commune au hero et au grand bandeau central. Les galeries sont pensées
              pour que chaque regard découvre un visuel distinct du fil narratif du bas de page — invitation au voyage,
              sans répétition inutile.
            </p>
          </div>
        </div>
        <p className={styles.footerLegal}>© {new Date().getFullYear()} Palace House · Marrakech</p>
      </footer>
    </div>
    </PalaceAmbientProvider>
  );
}
