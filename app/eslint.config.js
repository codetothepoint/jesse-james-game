import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Layer rules for src/ (see src/README.md, "Layers"):
// engine/ is drawing and timing: it imports only from engine/ (no packages, no game rules).
// game/ imports only from game/ and engine/. platform/ wraps browser services. main.ts wires them.
const onlyFrom = (files, allowed, message) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { regex: `^(?!${allowed.map((a) => a.replaceAll('.', '\\.')).join('|')})`, message },
        ],
      },
    ],
  },
})

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['scripts/**', 'tests/**', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
  onlyFrom(['src/engine/**'], ['./'], 'engine/ imports only from engine/ (src/README.md)'),
  onlyFrom(
    ['src/game/**'],
    ['./', '../engine/'],
    'game/ imports only from game/ and engine/ (src/README.md)',
  ),
  prettier,
)
