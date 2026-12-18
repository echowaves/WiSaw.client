import { transformWithOxc } from 'vite'

/**
 * Vite 8's built-in `vite:oxc` transform derives the parser language from the
 * file extension, so it rejects JSX inside `.js` files ("JSX syntax is
 * disabled"). This project writes JSX in `.js` files, so run oxc ourselves
 * (which accepts an explicit `lang`) with the automatic JSX runtime, ahead of
 * the built-in transform. Fast Refresh registration stays with the built-in
 * transform and @vitejs/plugin-react.
 *
 * Only source files under `src/` are touched; dependencies ship compiled code.
 * Files without `<` cannot contain JSX and are skipped.
 */
export function jsxInJsPlugin () {
  return {
    name: 'wisaw:jsx-in-js',
    enforce: 'pre',
    async transform (code, id) {
      const [filepath] = id.split('?')
      if (!filepath.endsWith('.js')) return null
      const normalized = filepath.replace(/\\/g, '/')
      if (!normalized.includes('/src/')) return null
      if (!code.includes('<')) return null
      // Mirror the built-in transform's default: outside production emit
      // source attribution (jsx-dev-runtime + fileName/lineNumber) so dev
      // error overlays keep per-component context. `this` is absent when the
      // plugin is called standalone (unit tests), which gets dev semantics
      // like the test runner does.
      const isProduction = this?.environment?.config?.isProduction ?? false
      const result = await transformWithOxc(code, filepath, {
        lang: 'jsx',
        jsx: { runtime: 'automatic', development: !isProduction },
        sourcemap: true
      })
      return { code: result.code, map: result.map }
    }
  }
}
