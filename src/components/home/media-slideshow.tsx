"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { homeSlideshow } from "@/lib/homepage-content";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { styles } from "./home-styles";

const PHOTO_DURATION_MS = 5000;

// Returns the first playable position after `from`, wrapping to the start.
function nextPlayable(from: number, failed: ReadonlySet<number>): number | undefined {
  const total = homeSlideshow.length;
  for (let step = 1; step <= total; step += 1) {
    const candidate = (from + step) % total;
    if (!failed.has(candidate)) return candidate;
  }
  return undefined;
}

function previousPlayable(from: number, failed: ReadonlySet<number>): number | undefined {
  const total = homeSlideshow.length;
  for (let step = 1; step <= total; step += 1) {
    const candidate = (from - step + total) % total;
    if (!failed.has(candidate)) return candidate;
  }
  return undefined;
}

export function MediaSlideshow() {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<ReadonlySet<number>>(() => new Set());

  const current = homeSlideshow[index];
  const playable = useMemo(
    () => homeSlideshow.map((_, position) => position).filter((position) => !failed.has(position)),
    [failed],
  );

  const advance = useCallback(() => {
    setIndex((value) => nextPlayable(value, failed) ?? value);
  }, [failed]);

  // Records a failed item and moves on from it, so it is never selected again.
  const handleFailure = useCallback((position: number) => {
    const updated = new Set(failed).add(position);
    setFailed(updated);
    setIndex((value) => (value === position ? (nextPlayable(position, updated) ?? position) : value));
  }, [failed]);

  useEffect(() => {
    if (current?.kind !== "photo") return;
    const timer = window.setTimeout(advance, PHOTO_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [advance, current]);

  // Preload the next photograph so the transition does not wait on the network.
  useEffect(() => {
    const nextPosition = nextPlayable(index, failed);
    const next = nextPosition === undefined ? undefined : homeSlideshow[nextPosition];
    if (next?.kind === "photo") {
      const preload = new window.Image();
      preload.src = next.src;
    }
  }, [failed, index]);

  if (!current || playable.length === 0) {
    return (
      <div className={styles.frame}>
        <p className={styles.fallback}>Institutional media is currently unavailable.</p>
      </div>
    );
  }

  return (
    <div className={styles.frame} aria-roledescription="carousel" aria-label="Institutional media showcase">
      <div key={index} className={styles.slideLayer}>
        {current.kind === "video" ? (
          <video
            className={styles.slideMedia}
            src={current.src}
            aria-label={current.label}
            autoPlay
            muted
            playsInline
            onEnded={advance}
            onError={() => handleFailure(index)}
          />
        ) : (
          <Image
            className={`${styles.slideMedia} ${reducedMotion ? "" : styles.photoZoom}`}
            src={current.src}
            alt={current.alt}
            fill
            sizes="100vw"
            priority={index === 0}
            onError={() => handleFailure(index)}
          />
        )}
      </div>

      {current.kind === "photo" ? (
        <p className={styles.caption} aria-live="polite">
          {current.caption}
        </p>
      ) : null}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => setIndex((value) => previousPlayable(value, failed) ?? value)}
          aria-label="Previous media"
        >
          ‹
        </button>
        <div className={styles.dots} role="group" aria-label="Choose media">
          {playable.map((position) => (
            <button
              key={position}
              type="button"
              className={`${styles.dot} ${position === index ? styles.dotActive : ""}`}
              onClick={() => setIndex(position)}
              aria-label={`Show media ${position + 1}`}
              aria-current={position === index}
            />
          ))}
        </div>
        <button type="button" className={styles.navButton} onClick={advance} aria-label="Next media">
          ›
        </button>
      </div>
    </div>
  );
}
