import { markStarted, showError } from './platform/boot.ts'
import { APP, SCREEN } from './app.ts'
import { Framebuffer } from './engine/framebuffer.ts'
import { startLoop } from './engine/loop.ts'
import { fillScale, Presenter } from './engine/present.ts'
import { Game } from './game/flow.ts'
import { RENDER_ORDER, SAMPLE_RATE } from './game/music/index.ts'
import { renderSounds, SOUND_VOLUME } from './game/sounds.ts'
import { renderSteps } from './engine/synth.ts'
import { HEIGHT, WIDTH } from './game/screen.ts'
import { MusicPlayer } from './platform/audio.ts'
import { Backdrop } from './platform/backdrop.ts'
import { fitToWindow, onGestureEnd, onHousingTap, onRelease, onTap } from './platform/input.ts'
import { registerServiceWorker } from './platform/service-worker.ts'
import { loadMusicOn, saveMusicOn } from './platform/storage.ts'

// Wires engine, game and platform together. Holds no game rules.
const canvas = document.querySelector<HTMLCanvasElement>('#screen')
if (!canvas) {
  throw new Error('Missing <canvas id="screen"> in index.html')
}
if (SCREEN.width !== WIDTH || SCREEN.height !== HEIGHT) {
  throw new Error('app.ts SCREEN and game/screen.ts disagree')
}

document.body.style.backgroundColor = APP.backgroundColor

const backdropCanvas = document.querySelector<HTMLCanvasElement>('#backdrop')
if (!backdropCanvas) {
  throw new Error('Missing <canvas id="backdrop"> in index.html')
}

const fb = new Framebuffer(SCREEN.width, SCREEN.height)
const presenter = new Presenter(canvas, fb)
const backdrop = new Backdrop(backdropCanvas, canvas, SCREEN) // A-02
// F13-R6, A-01: the music as it was left, remembered on the phone.
const game = new Game(Math.random, { musicOn: loadMusicOn(), onMusicChange: saveMusicOn })
const music = new MusicPlayer(SAMPLE_RATE)
const sounds = renderSounds(SAMPLE_RATE) // AU-15, AU-18, AU-19: short, so made at once

// ADR-0003: the pieces and the woods render a few notes per frame, after the first frame, so the
// title keeps drawing, the frame's loop first. Each is handed over as soon as it is done. Each frame
// spends at most RENDER_BUDGET_MS on it.
const RENDER_BUDGET_MS = 6
let next = 0
let rendering: Generator<void, Float32Array> | null = null
let firstFrame = true

function renderSomeMusic(): void {
  if (firstFrame) {
    firstFrame = false
    return
  }
  const stop = performance.now() + RENDER_BUDGET_MS
  while (performance.now() < stop) {
    const entry = RENDER_ORDER[next]
    if (!entry) return
    rendering ??= renderSteps(entry.score, SAMPLE_RATE)
    const step = rendering.next()
    if (step.done) {
      music.add(entry.name, step.value)
      rendering = null
      next += 1
    }
  }
}

// AU-07: sound is best-effort. A browser without Web Audio, or one that refuses it, must never stop
// the game, so every call into the player is caught here.
function withSound(action: () => void): void {
  try {
    action()
  } catch (error) {
    console.warn('Music unavailable:', error)
  }
}

fitToWindow(presenter, SCREEN, fillScale, (housing) => {
  game.setHousing(housing) // A-02
})
onTap(canvas, SCREEN, (x, y) => {
  game.tap(x, y)
  withSound(() => {
    music.unlock() // AU-07: the tap is the gesture that lets sound play
  })
})
onHousingTap(canvas, SCREEN, (x, y) => {
  game.tapHousing(x, y) // F13-R10: the MENU chevron sits in the housing on a wide phone
  withSound(() => {
    music.unlock()
  })
})
onRelease(canvas, SCREEN, (dx, dy) => {
  game.release(dx, dy)
})
onGestureEnd(canvas, () => {
  withSound(() => {
    music.unlock()
  })
})
// A-04: a failing frame is shown on screen and the loop goes on; the first drawn frame hides the
// "did not start" line.
function guarded(action: () => void): void {
  try {
    action()
  } catch (error) {
    showError(error)
  }
}

startLoop({
  update: (dt) => {
    guarded(() => {
      game.update(dt)
    })
  },
  draw: () => {
    guarded(() => {
      game.draw(fb)
      presenter.present(fb)
      document.body.classList.toggle('jjg-left', game.frameAlign() === 'left') // A-02
      backdrop.update(
        game.backdrop(),
        (bfb, x, y) => {
          game.drawBackdrop(bfb, x, y)
        },
        game.backdropStep(), // AR-32: the fire and smoke move in the housing too
      )
      markStarted()
    })
  },
  frame: () => {
    withSound(() => {
      music.update(game.music())
      music.updateBed(game.bed()) // AU-17
      for (const sound of game.takeSounds()) {
        music.playOnce(sound, sounds[sound], SOUND_VOLUME[sound]) // AU-15, AU-18, AU-19
      }
    })
    guarded(renderSomeMusic)
  },
})
registerServiceWorker() // A-03
