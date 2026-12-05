// A fixed-step game loop: update() runs at `stepsPerSecond` whatever the display's refresh rate;
// draw() runs on animation frames in which at least one step ran (a 120 Hz screen does not draw the
// same picture twice), and frame(), if given, on every animation frame. Long gaps (a backgrounded tab) are clamped so the game
// does not race to catch up.

export interface LoopHooks {
  update(dt: number): void
  draw(): void
  frame?(): void
}

export const MAX_STEPS_PER_FRAME = 5

// Pure step counter, separated from requestAnimationFrame so it can be unit-tested.
export function stepsFor(
  accumulated: number,
  elapsed: number,
  step: number,
): { steps: number; rest: number } {
  let total = accumulated + Math.max(0, elapsed)
  let steps = Math.floor(total / step)
  if (steps > MAX_STEPS_PER_FRAME) {
    steps = MAX_STEPS_PER_FRAME
    total = steps * step
  }
  return { steps, rest: total - steps * step }
}

export function startLoop(hooks: LoopHooks, stepsPerSecond = 60): () => void {
  const step = 1 / stepsPerSecond
  let last: number | null = null
  let accumulated = 0
  let handle = 0
  let drawn = false
  const frame = (now: number): void => {
    const elapsed = last === null ? 0 : (now - last) / 1000
    last = now
    const { steps, rest } = stepsFor(accumulated, elapsed, step)
    accumulated = rest
    for (let i = 0; i < steps; i += 1) {
      hooks.update(step)
    }
    if (steps > 0 || !drawn) {
      hooks.draw()
      drawn = true
    }
    hooks.frame?.()
    handle = requestAnimationFrame(frame)
  }
  handle = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(handle)
  }
}
