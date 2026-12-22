"use client";

import Image from "next/image";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { styles } from "./home-styles";

const INTRO_DURATION_MS = 2600;

type OpeningIntroProps = {
  onDone: () => void;
};

export function OpeningIntro({ onDone }: OpeningIntroProps) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      onDone();
      return;
    }
    const timer = window.setTimeout(onDone, INTRO_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onDone, reducedMotion]);

  return (
    <div className={styles.intro} role="dialog" aria-label="Introduction" aria-modal="true">
      <Image
        src="/images/Nature%E2%80%99s%20Voice%20Yin-Yang%20Emblem.png"
        alt="Green Centre Institute of Natural Medicine logo"
        width={128}
        height={128}
        priority
        className={styles.introLogo}
      />
      <p className={styles.introTheme}>Understanding the Voice of Nature</p>
      <button type="button" className={styles.introSkip} onClick={onDone}>
        Skip intro
      </button>
    </div>
  );
}
