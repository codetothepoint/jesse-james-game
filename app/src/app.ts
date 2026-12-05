// Identity and fixed numbers of the game, in one place. vite.config.ts, the e2e tests and the icon
// script read these too, so nothing here may touch the DOM.

export const APP = {
  // Working title from the spike (docs/prior-art/spike). The final name is open: specs/open-questions.md.
  name: 'Straighten the Picture',
  shortName: 'Picture',
  // ADR-0002: the public build repository's GitHub Pages path.
  basePath: '/jesse-james-game-app/',
  // Housing colour around the game screen; also the PWA theme and splash colour.
  backgroundColor: '#0c0907',
} as const

// ADR-0001: the game draws into a fixed portrait framebuffer, scaled up by whole numbers.
export const SCREEN = { width: 180, height: 320 } as const
