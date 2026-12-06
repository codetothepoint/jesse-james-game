// The game's screen in game pixels (specs/01-design-rules.md G-06, specs/03-art-direction.md AR-01):
// 320 x 180, landscape (ADR-0005). Matches SCREEN in app.ts, which game code may not import; main.ts
// checks the two agree.
export const WIDTH = 320
export const HEIGHT = 180
