import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'node:path'
import commonjs from 'vite-plugin-commonjs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const isDoctorVersion = mode === 'doctor'
    // On GitHub Pages the site is served under /<repo>/, so allow a prefix to be injected at build time.
    const basePrefix = process.env.BASE_PREFIX ?? ''
    const base = isDoctorVersion
        ? `${basePrefix}/form-doctor/`
        : `${basePrefix}/form/`
    const outDir = isDoctorVersion ? './dist-doctor/' : './dist/'

    return {
        plugins: [react(), commonjs()],
        base,
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
                // jsPDF lazy-imports these for raster/HTML rendering we don't
                // use (we only do vector SVG->PDF via svg2pdf.js). Stub them
                // out so they don't get emitted as build chunks.
                html2canvas: path.resolve(__dirname, './src/empty-module.ts'),
                canvg: path.resolve(__dirname, './src/empty-module.ts'),
                dompurify: path.resolve(__dirname, './src/empty-module.ts'),
            },
        },
        build: {
            outDir: outDir,
            emptyOutDir: true,
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (!id.includes('node_modules')) return
                        if (/[/\\]d3[-/]/.test(id) || /[/\\]d3[/\\]/.test(id))
                            return 'd3'
                        if (/[/\\](jspdf|svg2pdf\.js)[/\\]/.test(id))
                            return 'pdf'
                        if (
                            /[/\\](react|react-dom|react-router|scheduler)[/\\]/.test(
                                id
                            )
                        )
                            return 'react'
                    },
                },
            },
        },
    }
})
