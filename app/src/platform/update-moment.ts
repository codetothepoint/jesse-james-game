// A-03: when a new version that is waiting may take over and reload the page.
export interface UpdateMoment {
  /** The game has not been hidden since it opened. */
  freshOpen: boolean
  /** The player has tapped since the game opened or last came back to the front. */
  tappedSinceFront: boolean
  /** The main menu is on screen. */
  onMenu: boolean
}

// Before the first tap since opening, or back at the front on the main menu and not tapped since.
export function updateNow(moment: UpdateMoment): boolean {
  return !moment.tappedSinceFront && (moment.freshOpen || moment.onMenu)
}
