import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'
import { APP, SHIPPED_EXTENSIONS } from './src/app.ts'

// ADR-0004: the build is served from a sub-path on GitHub Pages (APP.basePath). Every URL in the app
// is relative to it, and the e2e tests load the app under it so a wrong path fails locally.
const BASE_PATH = APP.basePath

// GitHub Pages cannot send response headers, so the content security policy is a meta tag. It is
// added to production builds only: the dev server injects inline scripts this policy would block.
const CONTENT_SECURITY_POLICY =
  "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    {
      name: 'jjg-index-html',
      transformIndexHtml: (html) =>
        html.replaceAll('%APP_NAME%', APP.name).replaceAll('%APP_BG%', APP.backgroundColor),
    },
    {
      name: 'jjg-content-security-policy',
      apply: 'build',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) =>
          html.replace(
            '<meta charset="UTF-8" />',
            `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`,
          ),
      },
    },
    VitePWA({
      // A-03: the page comes from the network whenever it can, so each open is the newest version;
      // a new version's offline copy takes over as soon as it has downloaded (skipWaiting). Nothing
      // reloads an open game, so no update interrupts a scene (ADR-0001).
      registerType: 'prompt',
      injectRegister: false,
      strategies: 'generateSW',
      includeManifestIcons: false,
      workbox: {
        globPatterns: [`**/*.{${SHIPPED_EXTENSIONS.join(',')}}`],
        // Music files are a few hundred KB each; keep the precache limit well above that.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // No cache-first navigation route: the page is network first, the precached copy offline.
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'jjg-pages', // G-07, ADR-0004 R-2: storage names start with jjg-
              networkTimeoutSeconds: 4,
              precacheFallback: { fallbackURL: 'index.html' },
            },
          },
        ],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        id: BASE_PATH,
        name: APP.name,
        short_name: APP.shortName,
        start_url: BASE_PATH,
        scope: BASE_PATH,
        display: 'fullscreen',
        orientation: 'landscape', // ADR-0005, A-02
        theme_color: APP.backgroundColor,
        background_color: APP.backgroundColor,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
})
