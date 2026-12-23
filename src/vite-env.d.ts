/// <reference types="vite/client" />

interface Window {
  /** Filled by index.html until src/main.tsx takes over. */
  earlyTaps?: Set<HTMLButtonElement>;
}
