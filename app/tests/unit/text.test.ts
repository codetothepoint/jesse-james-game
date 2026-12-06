import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  CREDITS,
  MONOLOGUE,
  NAME,
  ONE_PLAYER,
  TAP_THE_PICTURE,
  TAP_TO_BEGIN,
  TAP_TO_PLAY_AGAIN,
  THE_END,
  WIN_CARD,
  YOU_WIN,
} from '../../src/game/text.ts'

// TX-01 to TX-14: every word the game shows is the spec's, read from specs/05-text.md itself.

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

// P02-W1 keeps P01's words on screen until W2 replaces them with TX-15 to TX-34, so the check
// against the rewritten spec waits for W2 (specs/passes/P02-game-frame.md, W1).
describe.skip('TX the text matches specs/05-text.md', () => {
  it('TX-01 to TX-04, TX-11, TX-13, TX-14 single lines', () => {
    expect(quoted('TX-01')).toEqual([...NAME])
    expect(quoted('TX-02')).toEqual([TAP_TO_BEGIN])
    expect(quoted('TX-03')).toEqual([ONE_PLAYER])
    expect(quoted('TX-04')).toEqual([TAP_THE_PICTURE])
    expect(quoted('TX-11')).toEqual([YOU_WIN])
    expect(quoted('TX-13')).toEqual([THE_END])
    expect(quoted('TX-14')).toEqual([TAP_TO_PLAY_AGAIN])
  })

  it('TX-05 to TX-09 the monologue cards, by nudge', () => {
    const ids: Record<number, string> = {
      1: 'TX-05',
      4: 'TX-06',
      7: 'TX-07',
      10: 'TX-08',
      13: 'TX-09',
    }
    expect(Object.keys(MONOLOGUE).map(Number)).toEqual([1, 4, 7, 10, 13])
    for (const [nudge, id] of Object.entries(ids)) {
      expect(entry(id)).toContain(`(nudge ${nudge})`)
      expect(MONOLOGUE[Number(nudge)], id).toEqual(block(id))
    }
  })

  it('TX-10 the win card', () => {
    expect([...WIN_CARD]).toEqual(block('TX-10'))
  })

  it('TX-12 the credits roll, line by line and kind by kind', () => {
    const rows = entry('TX-12')
      .split('\n')
      .map((line) => line.trim())
      .filter(
        (line) => line.startsWith('|') && !line.startsWith('|---') && !line.startsWith('| Line'),
      )
      .map((line) => line.split('|').map((cell) => cell.trim()))
      .map(([, text, kind]) => (text === '–' ? { kind: 'blank', text: '' } : { kind, text }))
    expect(CREDITS.map((line) => ({ kind: line.kind, text: line.text }))).toEqual(rows)
  })
})
