"use client";

import { useSyncExternalStore } from "react";
import { styles } from "./home-styles";

const LAGOS_TIME_ZONE = "Africa/Lagos";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAGOS_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAGOS_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

// Ticks once per second. The server snapshot is null, so the time is only rendered after hydration.
function subscribeToClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

function getClockSnapshot() {
  return Math.floor(Date.now() / 1000);
}

export function LagosClock() {
  const seconds = useSyncExternalStore(subscribeToClock, getClockSnapshot, () => null);
  if (seconds === null) return null;

  const now = new Date(seconds * 1000);

  return (
    <p className={styles.clock}>
      <time dateTime={now.toISOString()}>
        {dateFormatter.format(now)} · {timeFormatter.format(now)}
      </time>
      <span className={styles.clockZone}> Lagos time</span>
    </p>
  );
}
