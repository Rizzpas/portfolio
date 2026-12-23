"use client";

import { useEffect } from "react";
import { getSoundEnabledSnapshot, playClickSound } from "@/lib/sound";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, summary, [data-click-sound]';

export function SoundProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!getSoundEnabledSnapshot()) return;
      if (!(event.target instanceof Element)) return;

      // Let the sound toggle button handle its own dedicated on/off feedback
      if (event.target.closest("[data-sound-toggle]")) return;

      const interactive = event.target.closest(INTERACTIVE_SELECTOR);
      if (!interactive) return;

      if (
        (interactive instanceof HTMLButtonElement ||
          interactive instanceof HTMLInputElement ||
          interactive instanceof HTMLSelectElement ||
          interactive instanceof HTMLTextAreaElement) &&
        interactive.disabled
      ) {
        return;
      }

      if (interactive.getAttribute("aria-disabled") === "true") return;

      playClickSound();
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  return <>{children}</>;
}
