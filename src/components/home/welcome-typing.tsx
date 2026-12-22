"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { styles } from "./home-styles";

const WELCOME_LINE = "WELCOME TO GREEN CENTRE";
const THEME_LINE = "UNDERSTANDING THE VOICE OF NATURE";
const TOTAL_CHARACTERS = WELCOME_LINE.length + THEME_LINE.length;

const TYPE_DELAY_MS = 55;
const ERASE_DELAY_MS = 30;
const HOLD_DELAY_MS = 5000;
const RESTART_DELAY_MS = 400;

type Phase = "typing" | "holding" | "erasing";

type WelcomeTypingProps = {
  active: boolean;
};

export function WelcomeTyping({ active }: WelcomeTypingProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");

  useEffect(() => {
    if (!active || reducedMotion) return;

    let timer: number;
    if (phase === "typing") {
      timer =
        count < TOTAL_CHARACTERS
          ? window.setTimeout(() => setCount((value) => value + 1), TYPE_DELAY_MS)
          : window.setTimeout(() => setPhase("holding"), 0);
    } else if (phase === "holding") {
      timer = window.setTimeout(() => setPhase("erasing"), HOLD_DELAY_MS);
    } else {
      timer =
        count > 0
          ? window.setTimeout(() => setCount((value) => value - 1), ERASE_DELAY_MS)
          : window.setTimeout(() => setPhase("typing"), RESTART_DELAY_MS);
    }
    return () => window.clearTimeout(timer);
  }, [active, count, phase, reducedMotion]);

  const shown = reducedMotion ? TOTAL_CHARACTERS : count;
  const welcomeText = WELCOME_LINE.slice(0, shown);
  const themeText = THEME_LINE.slice(0, Math.max(0, shown - WELCOME_LINE.length));
  const underlineProgress = Math.min(
    1,
    Math.max(0, shown - WELCOME_LINE.length) / THEME_LINE.length,
  );
  const isTyping = phase === "typing" && !reducedMotion;

  return (
    <div className={styles.welcome}>
      <h1 className={styles.welcomeTitle}>
        <span className="sr-only">{WELCOME_LINE}</span>
        <span aria-hidden="true">
          {welcomeText}
          {isTyping && shown < WELCOME_LINE.length ? <span className={styles.caret} /> : null}
        </span>
      </h1>
      <p className={styles.welcomeThemeWrap}>
        <span className={styles.welcomeTheme}>
          <span className="sr-only">{THEME_LINE}</span>
          <span aria-hidden="true">
            {themeText}
            {isTyping && shown >= WELCOME_LINE.length ? <span className={styles.caret} /> : null}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={styles.themeUnderline}
          style={{ transform: `scaleX(${underlineProgress})` }}
        />
      </p>
    </div>
  );
}
