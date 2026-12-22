"use client";

import { useSyncExternalStore } from "react";
import { MediaSlideshow } from "./media-slideshow";
import { OpeningIntro } from "./opening-intro";
import { styles } from "./home-styles";
import { WelcomeTyping } from "./welcome-typing";

const INTRO_SEEN_KEY = "green-centre-intro-seen";

// Remembers that the intro has played this session, even if sessionStorage is unavailable.
let introSeenInMemory = false;
const introListeners = new Set<() => void>();

function subscribeToIntro(listener: () => void) {
  introListeners.add(listener);
  return () => {
    introListeners.delete(listener);
  };
}

function hasSeenIntro() {
  if (introSeenInMemory) return true;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markIntroSeen() {
  introSeenInMemory = true;
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // Ignored: the intro will show again on the next visit.
  }
  introListeners.forEach((listener) => listener());
}

// Shows the opening introduction once per browser session. The welcome typing starts only after it closes.
export function HomeHero() {
  // The server renders the intro; the client reads the stored flag without a hydration mismatch.
  const seen = useSyncExternalStore(subscribeToIntro, hasSeenIntro, () => false);
  const introOpen = !seen;

  return (
    <section className={styles.hero} aria-label="Welcome">
      {introOpen ? <OpeningIntro onDone={markIntroSeen} /> : null}
      <div className={styles.heroGradient} aria-hidden="true" />
      <WelcomeTyping active={!introOpen} />
      <MediaSlideshow />
    </section>
  );
}
