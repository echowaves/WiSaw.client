import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

import { asyncCssPlugin } from './src/build/vite-plugin-async-css.js'
import { jsxInJsPlugin } from './src/build/vite-plugin-jsx-in-js.js'

export default defineConfig({
    plugins: [
        // Vite 8 (Rolldown) derives the oxc parser language from the file
        // extension, so JSX in .js files must be transformed up front; the
        // plugin rewrites them with the automatic JSX runtime before the
        // built-in vite:oxc transform sees them.
        jsxInJsPlugin(),
        react(),
        svgr(),
        // Registered last so the emitted stylesheet links are already in the HTML it receives.
        asyncCssPlugin()
    ],
    server: {
        port: 3000,
        open: true
    },
    build: {
        outDir: 'build',
        sourcemap: false
    },
    optimizeDeps: {
        // The dep scanner parses .js entries with the extension-derived module
        // type; tell it (and the optimizer) to read .js as JSX. This is the
        // Vite 8 successor of the old optimizeDeps.esbuildOptions.loader hack.
        rolldownOptions: {
            moduleTypes: {
                '.js': 'jsx'
            }
        }
    },
    test: {
        environment: 'jsdom',
        setupFiles: './src/setupTests.js',
        globals: true
    }
})
