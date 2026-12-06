import { describe, expect, it } from 'vitest'
import { updateNow } from '../../src/platform/update-moment.ts'

// A-03: a waiting new version takes over only at a quiet moment.
describe('A-03 update moment', () => {
  it('A-03 updates before the first tap since the game opened, on any screen', () => {
    expect(updateNow({ freshOpen: true, tappedSinceFront: false, onMenu: false })).toBe(true)
  })
  it('A-03 waits once the player has tapped since opening', () => {
    expect(updateNow({ freshOpen: true, tappedSinceFront: true, onMenu: false })).toBe(false)
    expect(updateNow({ freshOpen: true, tappedSinceFront: true, onMenu: true })).toBe(false)
  })
  it('A-03 updates on coming back to the front on the main menu, before a tap', () => {
    expect(updateNow({ freshOpen: false, tappedSinceFront: false, onMenu: true })).toBe(true)
  })
  it('A-03 never updates on coming back to the front in a level, cut scene or credits', () => {
    expect(updateNow({ freshOpen: false, tappedSinceFront: false, onMenu: false })).toBe(false)
  })
})
