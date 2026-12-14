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
  '.T........F.......T.',
  '....R..w........B...',
  '...B.........w......',
  '....................',
  'BRwB...BTwRB........',
  '...BRwBB...BBwR..BTw',
  '..............RBwB..',
  '.....R.w...B........',
  '..T.........w.T.w...',
  'TB.......S........BT',
]
