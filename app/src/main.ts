import { APP, SCREEN } from './app.ts'
import { Framebuffer } from './engine/framebuffer.ts'
import { startLoop } from './engine/loop.ts'
import { integerScale, Presenter } from './engine/present.ts'
import { createPlaceholder } from './game/placeholder.ts'
import { fitToWindow, onTap } from './platform/input.ts'
import { registerServiceWorker } from './platform/service-worker.ts'

// Wires engine, game and platform together. Holds no game rules.
const canvas = document.querySelector<HTMLCanvasElement>('#screen')
if (!canvas) {
  throw new Error('Missing <canvas id="screen"> in index.html')
}

document.body.style.backgroundColor = APP.backgroundColor

const fb = new Framebuffer(SCREEN.width, SCREEN.height)
const presenter = new Presenter(canvas, fb)
const scene = createPlaceholder()

fitToWindow(presenter, SCREEN, integerScale)
onTap(canvas, SCREEN, (x, y) => {
  scene.tap(x, y)
})
startLoop({
  update: (dt) => {
    scene.update(dt)
  },
  draw: () => {
    scene.draw(fb)
    presenter.present(fb)
  },
})
registerServiceWorker()
