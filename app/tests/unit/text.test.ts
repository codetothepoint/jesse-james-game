import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as TEXT from '../../src/game/text.ts'

// TX-01, TX-15 to TX-34: every word the game shows is the spec's, read from specs/05-text.md itself.

const SPEC = readFileSync(new URL('../../../specs/05-text.md', import.meta.url), 'utf8')

// The entry for one TX ID: its line and any indented lines under it, up to the next entry.
function entry(id: string): string {
  const start = SPEC.indexOf(`- **${id}**`)
  expect(start, id).toBeGreaterThanOrEqual(0)
  const next = SPEC.indexOf('\n- **TX-', start + 1)
  const heading = SPEC.indexOf('\n## ', start + 1)
  const ends = [next, heading, SPEC.length].filter((i) => i > 0)
  return SPEC.slice(start, Math.min(...ends))
}
// The `quoted` strings on an entry's first line.
const quoted = (id: string): string[] =>
  [...(entry(id).split('\n')[0] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '')
// The lines of an entry's fenced block, indentation removed.
function block(id: string): string[] {
  const match = /```\n([\s\S]*?)\n\s*```/.exec(entry(id))
  expect(match, id).not.toBeNull()
  return (match?.[1] ?? '').split('\n').map((line) => line.trim())
}

describe('TX the text matches specs/05-text.md', () => {
  it('TX-01, TX-15, TX-17 to TX-22, TX-24, TX-25, TX-27 to TX-29, TX-31, TX-34, TX-51, TX-52 single lines', () => {
    const lines: Record<string, string> = {
      'TX-01': TEXT.NAME,
      'TX-15': TEXT.INTRO_SHOT,
      'TX-17': TEXT.START,
      'TX-18': TEXT.LEVELS,
      'TX-19': TEXT.CREDITS,
      'TX-20': TEXT.MUSIC_ON,
      'TX-21': TEXT.MUSIC_OFF,
      'TX-22': TEXT.PICTURE_HINT,
      'TX-24': TEXT.PICTURE_INTRO_SHOT,
      'TX-25': TEXT.PICTURE_OUTRO_SHOT,
      'TX-27': TEXT.PICTURE_NAME,
      'TX-28': TEXT.BACK,
      'TX-29': TEXT.FINAL_1_SHOT,
      'TX-31': TEXT.FINAL_2_SHOT,
      'TX-34': TEXT.CREDITS_HINT,
      'TX-51': TEXT.RESUME,
      'TX-52': TEXT.MENU,
    }
    for (const [id, text] of Object.entries(lines)) expect(quoted(id), id).toEqual([text])
  })

  it('TX-53 the main menu title, two lines', () => {
    expect(quoted('TX-53')).toEqual([...TEXT.TITLE])
  })

  it('TX-16, TX-23, TX-26, TX-30, TX-32 title cards, TX-33 the credits roll', () => {
    const blocks: Record<string, readonly string[]> = {
      'TX-16': TEXT.INTRO_CARD,
      'TX-23': TEXT.PICTURE_INTRO_CARD,
      'TX-26': TEXT.PICTURE_OUTRO_CARD,
      'TX-30': TEXT.FINAL_1_CARD,
      'TX-32': TEXT.FINAL_2_CARD,
      'TX-33': TEXT.CREDITS_ROLL,
    }
    for (const [id, text] of Object.entries(blocks)) expect([...text], id).toEqual(block(id))
  })

  it('TX-36 to TX-50 the stakeout', () => {
    expect([TEXT.STAKEOUT_NAME]).toEqual(quoted('TX-48'))
    expect([...TEXT.BOB_INTRO_CARD]).toEqual([...quoted('TX-36'), '', ...quoted('TX-37')])
    expect([...TEXT.OBJECTIVE_CARD]).toEqual(block('TX-38'))
    const phrases = ['TX-39', 'TX-40', 'TX-41', 'TX-42', 'TX-43', 'TX-44', 'TX-49', 'TX-50']
    expect([...TEXT.BUBBLE_PHRASES]).toEqual(phrases.flatMap(quoted))
    expect([...TEXT.FRANK_OUTRO_CARD]).toEqual(quoted('TX-45'))
    expect([...TEXT.BOB_OUTRO_CARD]).toEqual(quoted('TX-46'))
    expect([...TEXT.FRANK_LAST_CARD]).toEqual(quoted('TX-47'))
  })

  it('TX-02 to TX-14 are withdrawn', () => {
    expect(SPEC).toContain('- **TX-02** to **TX-14**: Withdrawn')
  })
})
