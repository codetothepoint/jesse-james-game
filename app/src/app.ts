// Identity and fixed numbers of the game, in one place. vite.config.ts, the e2e tests and the icon
// script read these too, so nothing here may touch the DOM.

export const APP = {
  // OQ-02 (specs/open-questions.md): the owner named the game on 2026-12-05. The short name is the
  // home-screen label, kept short enough not to be cut off.
  name: 'Jesse James Adventures',
  shortName: 'Jesse James',
  // ADR-0002: the public build repository's GitHub Pages path.
  basePath: '/jesse-james-game-app/',
  // Housing colour around the game screen; also the PWA theme and splash colour.
  backgroundColor: '#0c0907',
} as const

// ADR-0001: the game draws into a fixed portrait framebuffer, scaled up by whole numbers.
export const SCREEN = { width: 180, height: 320 } as const

// File types the build may contain (ADR-0002). vite.config.ts precaches exactly these for offline
// play, and tools/check-build-output.mjs refuses a build holding anything else. Add a type here,
// and nowhere else, when a pass ships a new kind of asset.
export const SHIPPED_EXTENSIONS = [
  'html',
  'js',
  'css',
  'webmanifest',
  'png',
  'mp3',
  'woff2',
  'ttf',
] as const
