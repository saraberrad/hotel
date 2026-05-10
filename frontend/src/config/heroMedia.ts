export const HERO_SLOT_COUNT = 9;
export const SLIDE_EXTENSIONS = ["jpg", "jpeg", "webp", "png"] as const;
export const HERO_IMAGE_QUALITY = 92;

/** Diaporama hero (sans vidéo) : `1` … `9` dans `public/media/`. */
export const HERO_LOCAL_GALLERY_STEMS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

export function mediaPathsForStem(stem: string): string[] {
  return SLIDE_EXTENSIONS.map((ext) => `/media/${stem}.${ext}`);
}

const U =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2560&q=88";
export const HERO_REMOTE_SLIDES = [U, U, U, U, U, U, U, U, U] as const;

/**
 * Carrousel « Découvrir » uniquement avec des visuels absents du bas de page
 * (évite les doublons avec splits 4–5, cartes 6–8, finale 9).
 */
export type IvorySlide = {
  id: string;
  src: string;
};

export const EDITORIAL_IVORY_SLIDES: readonly IvorySlide[] = [
  { id: "ivory-1", src: "/media/1.jpg" },
  { id: "ivory-2", src: "/media/2.jpg" },
  { id: "ivory-3", src: "/media/3.jpg" },
  { id: "ivory-10", src: "/media/10.jpeg" },
  { id: "ivory-11", src: "/media/11.jpeg" },
] as const;

export const EDITORIAL_SPLITS = [
  {
    id: "journal",
    imageSrc: "/media/4.jpg",
    eyebrow: "Le journal",
    title: "Saisons, matières, rencontres",
    body: "Lumière du lieu, textures du marbre et du bois : nous suivons le calendrier du palace comme une partition — carnets de maison, inspirations du jardin, lettres du concierge. Chaque saison impose son rythme : les foules du printemps, le calme doré de l’automne, les longues soirées où les salons redeviennent des salons de lecture. Ce journal n’est pas une vitrine : c’est la mémoire vivante de ce qui se joue entre les murs, pour celles et ceux qui font tourner la maison avec discrétion. Les équipes y retrouvent des repères sensibles — un parfum dans un couloir, une table à repositionner avant l’arrivée — autant de gestes qui composent la légende Palace House.",
    linkHref: "/dashboard",
    linkLabel: "Explorer l’espace",
    reverse: false,
  },
  {
    id: "lieux",
    imageSrc: "/media/5.jpg",
    eyebrow: "Les lieux",
    title: "Chaque espace a son silence",
    body: "Du salon aux suites, matière et lumière composent la promesse faite à chaque hôte — et à vos équipes qui la tiennent au quotidien. Un palace se lit comme une succession de seuils : le pas plus lent sur un tapis, la voix qui baisse près d’une porte close, le geste du personnel qui anticipe sans interrompre. Les perspectives du lieu orientent le regard vers ce qui compte — une vue, une colonnade, un détail de ferronnerie — sans jamais crier l’effort derrière. C’est cette cohérence silencieuse que nous cultivons : des espaces où le luxe ne se démontre pas, mais se ressent, du premier contact à la dernière minute du séjour.",
    linkHref: "/rooms",
    linkLabel: "Découvrir les chambres",
    reverse: true,
  },
] as const;

export const EDITORIAL_CARDS = [
  {
    imageSrc: "/media/6.jpg",
    title: "Réservations & planning",
    body: "Disponibilités et chorégraphie des arrivées : le rythme du palace, sans friction. Visualiser les flux, bloquer une suite au bon étage, ajuster une prévenance avant la voiture au porche — tout doit tenir dans une même respiration. Palace House transforme le planning en partition lisible pour vos équipes : moins de surprises, plus de temps pour l’accueil véritable. Les pics d’activité deviennent des moments maîtrisés ; les exceptions restent humaines, jamais chaotiques.",
  },
  {
    imageSrc: "/media/7.jpg",
    title: "Séjours & expérience",
    body: "Du premier café au dernier geste du concierge — une suite logique pour clôturer avec élégance. Un séjour réussi se joue dans les transitions : la remise des clés, le silence du couloir, la note qui part sans friction. Nous aidons à suivre les préférences, les touchpoints et les promesses faites au voyageur, pour que la maison parle une seule voix du début à la fin. L’expérience palace n’est pas une succession de services : c’est une ligne continue de respect du temps et du désir.",
  },
  {
    imageSrc: "/media/8.jpg",
    title: "Mémoire & traçabilité",
    body: "Journal de maison et rôles : la conformité au service du silence et de la confiance. Savoir qui a validé quoi, retrouver une décision sans exposer le client, garder une trace claire pour les audits comme pour les équipes du terrain — voilà ce que nous sécurisons sans alourdir le geste quotidien. La traçabilité n’est pas bureaucratie : c’est la garantie que la maison peut répondre de son excellence, même lorsque personne ne regarde.",
  },
] as const;

/** Plein écran avant le footer — image 9. */
export const EDITORIAL_FINALE = {
  imageSrc: "/media/9.jpg",
  eyebrow: "La signature de la maison",
  title: "Une adresse, une promesse",
  tagline: "Palace House · Marrakech",
} as const;

export const HERO_REMOTE_VIDEO_HD =
  "https://videos.pexels.com/video-files/3045163/3045163-hd_1920_1080_30fps.mp4";
export const HERO_REMOTE_VIDEO_HD_2 =
  "https://videos.pexels.com/video-files/5672998/5672998-hd_1920_1080_25fps.mp4";
export const HERO_REMOTE_VIDEO_FALLBACK =
  "https://videos.pexels.com/video-files/2499611/2499611-hd_1920_1080_30fps.mp4";
export const HERO_VIDEO_CACHE_QUERY = "";
export const HERO_LOCAL_HD_FILENAME = "hero-hd.mp4";

/** Vidéo hero entre triptyque et éditoriaux (`public/media/hero2.mp4`). */
export const HERO_MID_VIDEO_FILENAME = "hero2.mp4";
export const HERO_MID_VIDEO_SRC = `/media/${HERO_MID_VIDEO_FILENAME}${HERO_VIDEO_CACHE_QUERY}`;

/** Fichier ambiance dans `public/media/` (prioritaire si pas de variable d’env). */
export const PALACE_AMBIENT_LOCAL_FILENAME = "aud.mp3";

/** Sources ambiance : env `NEXT_PUBLIC_PALACE_AMBIENT_AUDIO` sinon `aud.mp3` puis repli domaine public. */
export function palaceAmbientSources(): readonly { src: string; type: string }[] {
  const env =
    typeof process !== "undefined" ? process.env.NEXT_PUBLIC_PALACE_AMBIENT_AUDIO?.trim() : "";
  if (env) {
    const type = /\.ogg(\?|$)/i.test(env) ? "audio/ogg" : "audio/mpeg";
    return [{ src: env, type }];
  }
  return [
    { src: `/media/${PALACE_AMBIENT_LOCAL_FILENAME}`, type: "audio/mpeg" },
    {
      src: "https://upload.wikimedia.org/wikipedia/commons/7/72/01_-_Introduction_No._1_in_C_major_BWV846.ogg",
      type: "audio/ogg",
    },
  ];
}
