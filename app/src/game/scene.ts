import type { Framebuffer } from '../engine/framebuffer.ts'

// A scene owns one screen of the game: title, a level, credits. The scene list and the order the
// player moves through them come from the specs (specs/passes/).
export interface Scene {
  update(dt: number): void
  draw(fb: Framebuffer): void
  // A tap at game-pixel coordinates (0..SCREEN.width, 0..SCREEN.height).
  tap(x: number, y: number): void
}
