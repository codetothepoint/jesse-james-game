import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import importX from 'eslint-plugin-import-x'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Layer rules for src/ (src/README.md, "Layers"). Zones are checked on RESOLVED file paths, so
// "./../platform/x.ts", "../engine/../platform/x.ts" and import() are all caught, and subfolders
// inside a layer (src/game/levels/) need no change here. Each zone names what a folder may NOT
// import; `except` lists what it may.
const zones = [
  // engine/: drawing and timing only.
  { target: './src/engine', from: './src', except: ['./engine'] },
  // generated/: data written by scripts/. Imports nothing.
  { target: './src/generated', from: './src', except: ['./generated'] },
  // game/: scenes and rules, testable in Node.
  { target: './src/game', from: './src', except: ['./engine', './game', './generated'] },
  // platform/: browser services.
  { target: './src/platform', from: './src', except: ['./engine', './platform', './app.ts'] },
  // app.ts: read by configs, tests and scripts too, so it imports nothing.
  { target: './src/app.ts', from: './src', except: ['./app.ts'] },
  // Binary assets are loaded by platform/ only (assets/README.md).
  { target: ['./src/engine', './src/generated', './src/game', './src/app.ts'], from: './assets' },
  // Nothing in src/ reaches into tests, scripts, or the rest of the repository.
  { target: './src', from: ['./tests', './scripts'] },
  { target: './src', from: '..', except: ['./app'] },
]

// engine/, generated/ and game/ use no packages, so game rules stay plain and testable in Node.
const noPackages = (files, message) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [{ regex: '^(?![./])', message }] }] },
})

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'import-x': importX },
    settings: {
      'import-x/extensions': ['.ts', '.js'],
      'import-x/resolver': {
        typescript: {
          project: ['./tsconfig.app.json', './tsconfig.node.json'],
          noWarnOnMultipleProjects: true,
        },
        node: { extensions: ['.ts', '.js'] },
      },
    },
    rules: {
      'import-x/no-restricted-paths': ['error', { zones }],
      'import-x/no-unresolved': ['error', { ignore: ['^virtual:'] }],
    },
  },
  {
    files: ['scripts/**', 'tests/**', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
  noPackages(
    ['src/engine/**', 'src/generated/**', 'src/game/**'],
    'engine/, generated/ and game/ import no packages (src/README.md)',
  ),
  prettier,
)
