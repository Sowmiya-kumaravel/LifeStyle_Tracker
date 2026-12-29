"use client";

import { useState, useSyncExternalStore } from "react";

type Theme = "system" | "light" | "dark";
const darkMode = "(prefers-color-scheme: dark)";

function subscribeToDarkMode(onChange: () => void) {
  const media = window.matchMedia(darkMode);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function prefersDark() {
  return window.matchMedia(darkMode).matches;
}

export function MoonlightToggle({ preference, cookieName }: { preference: Theme; cookieName: string }) {
  const [theme, setTheme] = useState(preference);
  const systemDark = useSyncExternalStore(subscribeToDarkMode, prefersDark, () => false);
  const isDark = theme === "dark" || (theme === "system" && systemDark);

  function toggle() {
    const currentDark = theme === "system" ? prefersDark() : theme === "dark";
    const next = currentDark ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${cookieName}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  return (
    <button className="moonlight" type="button" aria-label="Moonlight" aria-pressed={isDark} onClick={toggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
      </svg>
    </button>
  );
}
