import { describe, expect, it } from 'vitest'

import { jsxInJsPlugin } from './vite-plugin-jsx-in-js'

// Vite 8's built-in oxc transform parses .js files without JSX, so the plugin
// rewrites JSX in source .js files ahead of it. These cases pin the filters
// and the automatic-runtime rewrite; the suite itself is the integration test
// (every component test renders JSX from .js files).
const plugin = jsxInJsPlugin()

describe('jsxInJsPlugin', () => {
  it('rewrites JSX in src .js files with dev attribution outside production', async () => {
    const out = await plugin.transform(
      'export default function Home () { return <main>hi</main> }',
      '/proj/src/containers/Home.js'
    )

    expect(out.code).not.toContain('<main>')
    // Standalone call = no resolved config = dev semantics: the jsx-dev-runtime
    // plus fileName/lineNumber keep per-component attribution in dev overlays.
    expect(out.code).toContain('jsx-dev-runtime')
    expect(out.code).toContain('fileName')
    expect(out.code).toContain('lineNumber')
  })

  it('uses the production jsx runtime when isProduction is set', async () => {
    const out = await plugin.transform.call(
      { environment: { config: { isProduction: true } } },
      'export default function Home () { return <main>hi</main> }',
      '/proj/src/containers/Home.js'
    )

    expect(out.code).toContain('react/jsx-runtime')
    expect(out.code).not.toContain('jsx-dev-runtime')
    expect(out.code).not.toContain('<main>')
  })

  it('leaves non-.js files alone', async () => {
    expect(await plugin.transform('const a = <div />', '/proj/src/index.jsx')).toBe(null)
  })

  it('leaves files outside src/ alone', async () => {
    expect(await plugin.transform('const a = <div />', '/proj/node_modules/dep/index.js')).toBe(null)
  })

  it('skips src .js files that cannot contain JSX', async () => {
    expect(await plugin.transform('export const answer = 42', '/proj/src/consts.js')).toBe(null)
  })
})
