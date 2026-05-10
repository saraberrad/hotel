"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { palaceAmbientSources } from "@/config/heroMedia";

type PalaceAmbientContextValue = {
  ambientPlaying: boolean;
  toggleAmbient: () => void;
};

const PalaceAmbientContext = createContext<PalaceAmbientContextValue | null>(null);

export function PalaceAmbientProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const ambientSources = useMemo(() => palaceAmbientSources(), []);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = 0.32;
    const sync = () => setAmbientPlaying(!el.paused);
    el.addEventListener("play", sync);
    el.addEventListener("pause", sync);
    sync();
    return () => {
      el.removeEventListener("play", sync);
      el.removeEventListener("pause", sync);
    };
  }, []);

  const toggleAmbient = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    try {
      await el.play();
    } catch {
      setAmbientPlaying(false);
    }
  }, []);

  return (
    <PalaceAmbientContext.Provider value={{ ambientPlaying, toggleAmbient }}>
      {/* Vidéos laissées muettes en continu ; ce flux joue une ambiance classique au clic « Écouter ». */}
      <audio ref={audioRef} loop preload="metadata" hidden>
        {ambientSources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
      </audio>
      {children}
    </PalaceAmbientContext.Provider>
  );
}

export function usePalaceAmbient(): PalaceAmbientContextValue {
  const ctx = useContext(PalaceAmbientContext);
  if (!ctx) {
    throw new Error("usePalaceAmbient doit être utilisé sous PalaceAmbientProvider");
  }
  return ctx;
}
