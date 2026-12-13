import { registerSW } from 'virtual:pwa-register'

// Registers the service worker that vite-plugin-pwa generates (ADR-0001): offline play. The page
// itself comes from the network first, and a new version's offline copy takes over as soon as it
// has downloaded, so there is nothing to wait for and nothing reloads (A-03). The game asks for a
// new version each time it comes back to the front.
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return
  }
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration?.update().catch(() => undefined) // A-03: ask again on coming back
        }
      })
    },
  })
}
