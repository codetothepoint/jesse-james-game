// A-04: never a silent blank screen. index.html carries a line that CSS shows after 8 seconds unless
// the game has drawn by then; an error while running is written, small, over the game. Imported
// first by main.ts, so its listeners are in place before anything else runs.

const ERROR_ID = 'error'
let shown = false

export function errorText(error: unknown): string {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : String(error)
  return `Something went wrong: ${message}`
}

export function showError(error: unknown): void {
  console.error(error)
  if (shown) {
    return // the first error is the one that matters
  }
  shown = true
  const line = document.createElement('p')
  line.id = ERROR_ID
  line.className = 'jjg-error'
  line.textContent = errorText(error)
  document.body.append(line)
}

// The game has drawn: the "did not start" line must never show.
export function markStarted(): void {
  document.getElementById('boot')?.remove()
}

window.addEventListener('error', (event) => {
  showError(event.error ?? event.message)
})
window.addEventListener('unhandledrejection', (event) => {
  showError(event.reason)
})
