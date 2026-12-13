// specs/features/F06-level-stakeout.md, The layout: the stakeout's map as data (F06-R17). Redesign
// the map by changing these rows, here and in the spec; the rules and drawing read any layout that
// parseMap accepts (stakeout-map.ts).
//
// One character a square, row 0 at the top:
//   =  the edge of the cut (cannot be entered)    .  open ground
//   R  a rock     B  a bush     T  a tree          w  a twig (passable; snaps)
//   F  Frank (on open ground)                      S  Bob's start (on open ground)
export const STAKEOUT_LAYOUT: readonly string[] = [
  '====================',
  '.T..B.w...F.w.B..R.T',
  '..R..w.B.w.w..T..B..',
  '.T..B..w..R..w..B...',
  '...w..T.B..w..R..T..',
  '.B..w....w..T..w..B.',
  '..T..R.w..B...w..R..',
  '.w..B...T..w.B..T.w.',
  '..R..w....w....w..B.',
  '.T..B..w.T..R.w..T..',
  '...R..w..S..w..B..R.',
]
