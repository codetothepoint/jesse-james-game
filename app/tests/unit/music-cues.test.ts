import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { seeded } from '../../src/engine/random.ts'
import { ENDING_VOLUME, FRAME_VOLUME, Game } from '../../src/game/flow.ts'
import { INTRO, LEVEL_LIST } from '../../src/game/levels.ts'
import { levelButton, MENU_BUTTONS, type MenuButton } from '../../src/game/menu.ts'
import { GUARD } from '../../src/game/shots.ts'
import { placement } from '../../src/game/stand-in.ts'
import { loadMusicOn, MUSIC_KEY, saveMusicOn } from '../../src/platform/storage.ts'

// P02-W3: the music each screen asks for, and the menu's music toggle (specs/04-audio.md,
// specs/06-architecture.md A-01, F13-R5, F13-R6).

const STEP = 1 / 60
const press = (game: Game, button: MenuButton): void => {
  const b = MENU_BUTTONS[button]
  game.tap(b.x + b.w / 2, b.y + b.h / 2)
}
function toMenu(game: Game): void {
  for (let i = 0; i < INTRO.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
  game.update(GUARD)
}
function skipRun(game: Game): void {
  for (let i = game.run.index; i < game.run.shots.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
}
function winLevel(game: Game): void {
  for (let i = 0; i < 30 && !game.level.won; i += 1) {
    const p = placement(game.level.tilt)
    game.tap(p.cx, p.cy)
    for (let t = 0; t < 3 && !game.level.won; t += STEP) game.update(STEP)
  }
  for (let i = 0; i < 600 && game.screen === 'level'; i += 1) game.update(STEP)
}
const PICTURE = LEVEL_LIST.findIndex((l) => l.kind === 'picture')
const frame = (take: number) => ({ piece: 'frame', volume: FRAME_VOLUME, loop: true, take })

describe('AU-04 AU-14 Dust on the Frame runs through the frame without starting over', () => {
  it('AU-04 AU-05 AU-14 intro, menu, picker, level cut scenes and level share one take', () => {
    const game = new Game(seeded(1))
    expect([FRAME_VOLUME, ENDING_VOLUME]).toEqual([0.9, 0.95]) // AU-05
    const cue = game.music()
    expect(cue).toEqual(frame(cue.take))
    const seen = [game.music()]
    toMenu(game)
    seen.push(game.music())
    press(game, 'levels')
    seen.push(game.music())
    game.update(GUARD)
    const b = levelButton(PICTURE)
    game.tap(b.x + 1, b.y + 1)
    seen.push(game.music())
    skipRun(game)
    expect(game.screen).toBe('level')
    seen.push(game.music())
    winLevel(game)
    expect(game.runKind).toBe('level-outro')
    seen.push(game.music())
    for (const c of seen) expect(c).toEqual(cue)
  })
})

describe('AU-06 AU-09 The Picture Hangs True', () => {
  it('AU-06 plays once from the final cut scenes through the credits; AU-14 then Dust starts over', () => {
    const game = new Game(seeded(2))
    const before = game.music().take
    toMenu(game)
    press(game, 'levels')
    game.update(GUARD)
    const b = levelButton(PICTURE)
    game.tap(b.x + 1, b.y + 1)
    skipRun(game)
    winLevel(game)
    skipRun(game) // the outro
    expect(game.runKind).toBe('final')
    const ending = game.music()
    expect(ending).toMatchObject({ piece: 'credits', volume: ENDING_VOLUME, loop: false })
    skipRun(game)
    expect(game.screen).toBe('credits')
    expect(game.music()).toEqual(ending) // the same take: it does not start over at the credits
    game.update(GUARD)
    game.tap(1, 1)
    expect(game.screen).toBe('menu')
    const after = game.music()
    expect(after.piece).toBe('frame')
    expect(after.take).not.toBe(before)
  })

  it('AU-06 from the menu, it starts with the credits; each visit starts it again', () => {
    const game = new Game(seeded(3))
    toMenu(game)
    press(game, 'credits')
    const first = game.music()
    expect(first).toMatchObject({ piece: 'credits', loop: false })
    game.update(GUARD)
    game.tap(1, 1)
    game.update(GUARD)
    press(game, 'credits')
    expect(game.music().piece).toBe('credits')
    expect(game.music().take).not.toBe(first.take)
  })
})

describe('AU-13 F13-R5 the music toggle', () => {
  it('AU-09 AU-13 off is silence everywhere; AU-14 back on starts Dust from its beginning', () => {
    const game = new Game(seeded(4))
    toMenu(game)
    const on = game.music()
    press(game, 'music')
    expect(game.music().piece).toBeNull()
    press(game, 'credits')
    expect(game.music().piece).toBeNull()
    game.update(GUARD)
    game.tap(1, 1)
    game.update(GUARD)
    press(game, 'start')
    expect(game.music().piece).toBeNull()
    const off = new Game(seeded(4), { musicOn: false })
    expect(off.music().piece).toBeNull() // F13-AC5: a stored off holds from the start
    const back = new Game(seeded(5))
    toMenu(back)
    const first = back.music()
    press(back, 'music')
    press(back, 'music')
    expect(back.music()).toEqual(frame(first.take + 1))
    expect(on.piece).toBe('frame')
  })
})

// A Storage that keeps its items in a map, or refuses everything.
function memoryStorage(refuse = false): Storage {
  const items = new Map<string, string>()
  const no = (): never => {
    throw new Error('refused')
  }
  return {
    get length() {
      return refuse ? no() : items.size
    },
    clear: () => (refuse ? no() : items.clear()),
    getItem: (k) => (refuse ? no() : (items.get(k) ?? null)),
    key: (i) => (refuse ? no() : ([...items.keys()][i] ?? null)),
    removeItem: (k) => (refuse ? no() : void items.delete(k)),
    setItem: (k, v) => (refuse ? no() : void items.set(k, v)),
  }
}

describe('A-01 F13-R6 the choice is remembered', () => {
  it('A-01 stored under jjg-music as off or on; missing or anything else is on', () => {
    expect(MUSIC_KEY).toBe('jjg-music')
    expect(MUSIC_KEY.startsWith('jjg-')).toBe(true)
    const storage = memoryStorage()
    expect(loadMusicOn(storage)).toBe(true) // the first time, music is on
    saveMusicOn(false, storage)
    expect(storage.getItem('jjg-music')).toBe('off')
    expect(loadMusicOn(storage)).toBe(false)
    saveMusicOn(true, storage)
    expect(storage.getItem('jjg-music')).toBe('on')
    expect(loadMusicOn(storage)).toBe(true)
    storage.setItem('jjg-music', 'maybe')
    expect(loadMusicOn(storage)).toBe(true)
    expect(storage.length).toBe(1) // nothing else is stored
  })

  it('A-01 G-07 where storage is refused or missing, the game runs on with music on', () => {
    const refused = memoryStorage(true)
    expect(loadMusicOn(refused)).toBe(true)
    expect(() => {
      saveMusicOn(false, refused)
    }).not.toThrow()
    expect(loadMusicOn(null)).toBe(true)
    expect(() => {
      saveMusicOn(false, null)
    }).not.toThrow()
  })

  it('F13-R6 the game tells the platform each press, and nothing else is reported', () => {
    const told: boolean[] = []
    const game = new Game(seeded(6), { musicOn: false, onMusicChange: (on) => told.push(on) })
    toMenu(game)
    expect(game.musicOn).toBe(false)
    press(game, 'music')
    press(game, 'music')
    expect(told).toEqual([true, false])
    press(game, 'levels')
    game.update(GUARD)
    const b = levelButton(0)
    game.tap(b.x + 1, b.y + 1)
    expect(game.screen).toBe('cut')
    expect(told).toEqual([true, false]) // the picker and START report nothing
    expect(LEVEL_LIST.length).toBeGreaterThan(0)
  })
})

describe('ADR-0004 R-2 storage names', () => {
  it('only platform/storage.ts touches storage, and its names start with jjg-', () => {
    const src = new URL('../../src/', import.meta.url)
    const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) =>
      f.endsWith('.ts'),
    )
    for (const file of files) {
      const text = readFileSync(new URL(file, src), 'utf8')
      if (/localStorage|sessionStorage|indexedDB|document\.cookie|caches\.open/.test(text))
        expect(file.replaceAll('\\', '/'), file).toBe('platform/storage.ts')
    }
    const storage = readFileSync(new URL('platform/storage.ts', src), 'utf8')
    const names = [...storage.matchAll(/'(jjg-[^']*|[a-z]+-[a-z-]+)'/g)].map((m) => m[1])
    expect(names).toEqual(['jjg-music'])
  })
})
