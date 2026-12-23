"use client";

import { useSyncExternalStore } from "react";
import {
  getSoundEnabledServerSnapshot,
  getSoundEnabledSnapshot,
  playToggleSound,
  subscribeSoundEnabled,
  toggleSoundEnabled,
} from "@/lib/sound";

export function SoundToggle() {
  const soundEnabled = useSyncExternalStore(
    subscribeSoundEnabled,
    getSoundEnabledSnapshot,
    getSoundEnabledServerSnapshot
  );

  const handleToggle = () => {
    const nextEnabled = toggleSoundEnabled();
    playToggleSound(nextEnabled);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      data-sound-toggle="true"
      aria-label={soundEnabled ? "Turn off click sounds" : "Turn on click sounds"}
      aria-pressed={soundEnabled}
      title={soundEnabled ? "Click sounds: On (click to mute)" : "Click sounds: Off (click to unmute)"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background p-1 transition-colors hover:border-ring"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
          soundEnabled
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {soundEnabled ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
            <path d="M16 9a5 5 0 0 1 0 6" />
            <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
            <line x1="22" x2="16" y1="9" y2="15" />
            <line x1="16" x2="22" y1="9" y2="15" />
          </svg>
        )}
      </span>
    </button>
  );
}
