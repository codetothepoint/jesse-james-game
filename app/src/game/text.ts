// Every word the game shows (specs/05-text.md). A change starts in the spec. Apart from the name,
// every word is a placeholder until P03 and the level passes.

export const NAME = 'Jesse James Adventures' // TX-01
// TX-53: the title over the main menu's scene, in two lines.
export const TITLE = ['The Adventures of', 'Jesse James'] as const

// The intro (F12)
export const INTRO_SHOT = 'Intro: animation (placeholder)' // TX-15
export const INTRO_CARD = ['Intro', '', 'A title card (placeholder)'] as const // TX-16

// The main menu and the level picker (F13)
export const START = 'START NEW GAME' // TX-17
export const RESUME = 'RESUME' // TX-51
export const MENU = 'MENU' // TX-52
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

// The stakeout (F06), in sentence case (TX-35 withdrawn).
export const STAKEOUT_NAME = 'The stakeout' // TX-48
export const BOB_INTRO_CARD = [
  'If I show them my prowess, Frank and Jesse will rightly have us in the James Gang.', // TX-36
  '',
  'I ought sneak up on Frank to show him my cunning.', // TX-37
] as const
// TX-38
export const OBJECTIVE_CARD = [
  'Objective',
  '',
  'Slyly approach Frank to gain his trust.',
  '',
  'Swipe up, down, left or right to step.',
] as const
// TX-39 to TX-44, TX-49, TX-50: the thought bubble, in order. Placeholders the owner will rewrite.
export const BUBBLE_PHRASES = [
  'A most injudicious twig.',
  'Hush, feet. Be circumspect.',
  'I am a shadow. A sizeable, audible shadow.',
  'That twig was not in my stratagem.',
  'Steady, Robert. Exhibit the prowess.',
  'The ground is in cahoots with Frank, evidently.',
  'Quieter, boots. With more decorum.',
  'A trifling noise. Inconsequential, near enough.',
] as const
// TX-45 to TX-47: the outro's cards.
export const FRANK_OUTRO_CARD = [
  'I heard you coming clear back at the creek, boy. A hog in a corncrib makes less racket.',
] as const
export const BOB_OUTRO_CARD = [
  "I aim to ride with the James Gang, Mr. James. I've got grit, and I'm handy.",
] as const
export const FRANK_LAST_CARD = ["Git on home, boy. And don't come creeping back."] as const
