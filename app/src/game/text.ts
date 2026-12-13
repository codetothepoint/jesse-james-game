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

// The stakeout (F06). Title cards are set in capitals (TX-35).
export const STAKEOUT_NAME = 'The stakeout' // TX-48
export const BOB_INTRO_CARD = [
  'IF I SHOW THEM MY PROWESS, FRANK AND JESSE WILL RIGHTLY HAVE US IN THE JAMES GANG.', // TX-36
  '',
  'I OUGHT SNEAK UP ON FRANK TO SHOW HIM MY CUNNING.', // TX-37
] as const
// TX-38
export const OBJECTIVE_CARD = [
  'OBJECTIVE',
  '',
  'SLYLY APPROACH FRANK TO GAIN HIS TRUST.',
  '',
  'SWIPE UP, DOWN, LEFT OR RIGHT TO STEP.',
] as const
// TX-39 to TX-44: the thought bubble, in order.
export const BUBBLE_PHRASES = [
  'MY CUNNING!',
  'TARNATION!',
  'CONSARN IT!',
  'DAD-BLAME IT!',
  'THUNDERATION!',
  'HANG IT ALL!',
] as const
// TX-45 to TX-47: the outro's cards.
export const FRANK_OUTRO_CARD = [
  'I HEARD YOU COMING CLEAR BACK AT THE CREEK, BOY. A HOG IN A CORNCRIB MAKES LESS RACKET.',
] as const
export const BOB_OUTRO_CARD = [
  "I AIM TO RIDE WITH THE JAMES GANG, MR. JAMES. I'VE GOT SAND, AND I'M HANDY.",
] as const
export const FRANK_LAST_CARD = ["GIT ON HOME, BOY. AND DON'T COME CREEPING BACK."] as const
