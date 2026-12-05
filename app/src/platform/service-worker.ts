import { registerSW } from 'virtual:pwa-register'

// Registers the service worker that vite-plugin-pwa generates (ADR-0001). A new version waits until
// every window of the game is closed, so no update prompt is shown and nothing reloads mid-play.
export function registerServiceWorker(): void {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    registerSW({ immediate: true })
  }
}
