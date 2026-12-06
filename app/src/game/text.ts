// Every word the game shows (specs/05-text.md). A change starts in the spec. Apart from the name,
// every word is a placeholder until P03 and the level passes.

export const NAME = 'Jesse James Adventures' // TX-01

// The intro (F12)
export const INTRO_SHOT = 'Intro: animation (placeholder)' // TX-15
export const INTRO_CARD = ['Intro', '', 'A title card (placeholder)'] as const // TX-16

// The main menu and the level picker (F13)
export const START = 'START' // TX-17
export const LEVELS = 'LEVELS' // TX-18
export const CREDITS = 'CREDITS' // TX-19
export const MUSIC_ON = 'MUSIC: ON' // TX-20
export const MUSIC_OFF = 'MUSIC: OFF' // TX-21
export const PICTURE_NAME = 'The picture (stand-in)' // TX-27
export const BACK = 'BACK' // TX-28

// The stand-in picture level and its cut scenes (F02)
export const PICTURE_HINT = 'Tap the picture to level it' // TX-22
export const PICTURE_INTRO_CARD = ['The picture', '', 'Intro card (placeholder)'] as const // TX-23
export const PICTURE_INTRO_SHOT = 'Picture intro: animation (placeholder)' // TX-24
export const PICTURE_OUTRO_SHOT = 'Picture outro: animation (placeholder)' // TX-25
export const PICTURE_OUTRO_CARD = ['The picture', '', 'Outro card (placeholder)'] as const // TX-26

// The final cut scenes and the credits (F04)
export const FINAL_1_SHOT = 'Final scene 1: animation (placeholder)' // TX-29
export const FINAL_1_CARD = ['Final scene 1', '', 'A title card (placeholder)'] as const // TX-30
export const FINAL_2_SHOT = 'Final scene 2: animation (placeholder)' // TX-31
export const FINAL_2_CARD = ['Final scene 2', '', 'A title card (placeholder)'] as const // TX-32
// TX-33: the credits roll, one line each; '' is a blank line.
export const CREDITS_ROLL = [
  'Credits (placeholder)',
  '',
  'Jesse James Adventures',
  '',
  'The real credits come later.',
  '',
  'The end',
] as const
export const CREDITS_HINT = 'Tap to go back to the menu' // TX-34
