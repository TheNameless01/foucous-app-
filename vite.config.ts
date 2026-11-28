import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type ResolvedConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into the active build outDir so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production web and desktop builds. Do not remove.
      (() => {
        let resolvedOutDir = 'dist';
        return {
          name: 'copy-unbundled-src-assets',
          apply: 'build',
          configResolved(config: ResolvedConfig) {
            resolvedOutDir = config.build.outDir;
          },
          closeBundle(error?: Error): void {
            if (error) {
              return;
            }
            const outDir = path.resolve(__dirname, resolvedOutDir);
            const srcAssets = path.resolve(__dirname, 'src/assets');
            const destAssets = path.resolve(outDir, 'src/assets');
            if (fs.existsSync(outDir) && fs.existsSync(srcAssets)) {
              fs.cpSync(srcAssets, destAssets, {recursive: true, force: true});
            }
          },
        };
      })(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
