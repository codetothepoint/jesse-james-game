// Identity and fixed numbers of the game, in one place. vite.config.ts, the e2e tests and the icon
// script read these too, so nothing here may touch the DOM.

export const APP = {
  // OQ-02 (specs/open-questions.md): the owner named the game on 2026-12-05. The short name is the
  // home-screen label, kept short enough not to be cut off.
  name: 'Jesse James Adventures',
  shortName: 'Jesse James',
  // ADR-0004: this repository's GitHub Pages path.
  basePath: '/jesse-james-game/',
  // Housing colour around the game screen; also the PWA theme and splash colour.
  backgroundColor: '#000000', // AR-14, A-02: the housing round the screen
} as const

// ADR-0005, specs/06-architecture.md A-02: the game draws into a fixed 320 x 180 landscape
// framebuffer, scaled up by whole numbers.
export const SCREEN = { width: 320, height: 180 } as const

// File types the build may contain (ADR-0004 R-1). vite.config.ts precaches exactly these for offline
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
