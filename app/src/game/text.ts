// Every word the game shows (specs/05-text.md). A change starts in the spec.

export const NAME = ['Jesse James', 'Adventures'] as const // TX-01
export const TAP_TO_BEGIN = 'TAP TO BEGIN' // TX-02
export const ONE_PLAYER = '1 PLAYER' // TX-03
export const TAP_THE_PICTURE = 'TAP THE PICTURE' // TX-04

// TX-05 to TX-09: the monologue cards, by the nudge after which each appears. '' is a blank line.
export const MONOLOGUE: Readonly<Record<number, readonly string[]>> = {
  1: ['It has been crooked', 'as long as I have', 'lived in this house.'],
  4: ['The horse does not know it is crooked.', '', 'I have known it', 'for some time.'],
  7: ['A man takes off his guns', 'and the room feels larger.', '', 'Or smaller.'],
  10: ['Someone is in the glass.', '', 'Someone is always', 'in the glass.'],
  13: ['If I can fix this one thing,', 'I can rest.'],
}

export const WIN_CARD = ['It hangs true.', '', 'Everything is', 'where it should be.'] as const // TX-10
export const YOU_WIN = 'YOU WIN THE GAME' // TX-11

export type CreditKind = 'gilt' | 'heading' | 'name' | 'blank'
export interface CreditLine {
  readonly kind: CreditKind
  readonly text: string
}

const gilt = (text: string): CreditLine => ({ kind: 'gilt', text })
const heading = (text: string): CreditLine => ({ kind: 'heading', text })
const name = (text: string): CreditLine => ({ kind: 'name', text })
const blank: CreditLine = { kind: 'blank', text: '' }

// TX-12
export const THE_END = 'The End' // TX-13, the roll's last line

export const CREDITS: readonly CreditLine[] = [
  gilt('Thank you for playing.'),
  blank,
  heading('PICTURE STRAIGHTENING'),
  name('Jesse'),
  blank,
  heading('STANDING BEHIND YOU'),
  name('Robert Ford'),
  blank,
  heading('SITTING DOWN, BRIEFLY'),
  name('Robert Ford'),
  blank,
  heading('THE HORSE'),
  name('The Horse'),
  blank,
  heading('THE SOFA'),
  name('Itself'),
  blank,
  heading('NAIL'),
  name('One (1) Nail'),
  blank,
  heading('DUST'),
  name('Courtesy of Missouri'),
  blank,
  heading('LEVEL DESIGN'),
  name('Gravity'),
  blank,
  blank,
  gilt('No pictures were harmed.'),
  blank,
  blank,
  gilt(THE_END),
]

export const TAP_TO_PLAY_AGAIN = 'TAP TO PLAY AGAIN' // TX-14
