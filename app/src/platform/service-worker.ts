import { registerSW } from 'virtual:pwa-register'
import { updateNow } from './update-moment.ts'

// Registers the service worker that vite-plugin-pwa generates (ADR-0001). A new version downloads in
// the background and takes over at a quiet moment, then the page reloads once (A-03). It does not
// wait for every window to close: Android keeps a closed tab alive, which stranded the old version.
// Returns the function main.ts calls on every tap.
export function registerServiceWorker(onMenu: () => boolean): () => void {
  let freshOpen = true
  let tappedSinceFront = false
  const noteTap = (): void => {
    tappedSinceFront = true
  }
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return noteTap
  }

  let waiting = false
  let applying = false
  const tryUpdate = (): void => {
    if (!waiting || applying || !updateNow({ freshOpen, tappedSinceFront, onMenu: onMenu() })) {
      return
    }
    applying = true
    void updateSW(true) // tells the waiting worker to take over, then reloads
  }
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      waiting = true
      tryUpdate()
    },
    onRegisteredSW(_url, registration) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          freshOpen = false
          return
        }
        tappedSinceFront = false
        tryUpdate()
        registration?.update().catch(() => undefined) // A-03: ask again on coming back
      })
    },
  })
  return noteTap
}
