// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

/**
 * Keep `astro dev` and `astro sync`/`check` Vite dependency caches separate.
 * `astro sync` (and `astro check`) runs Vite with NODE_ENV=production, which
 * otherwise overwrites node_modules/.vite/deps/react_jsx-dev-runtime.js with
 * react-jsx-dev-runtime.production.js (`exports.jsxDEV = void 0`) while `astro dev`
 * is running — crashing React hydration with `_jsxDEV is not a function` on hard refresh.
 */
function isolateViteCacheByCommand() {
  return {
    name: 'isolate-vite-cache',
    hooks: {
      /** @param {{ command: string; updateConfig: (cfg: any) => void }} ctx */
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command === 'dev') {
          updateConfig({
            vite: {
              cacheDir: fileURLToPath(new URL('./node_modules/.vite-dev', import.meta.url)),
            },
          });
        } else if (command === 'sync') {
          updateConfig({
            vite: {
              cacheDir: fileURLToPath(new URL('./node_modules/.vite-sync', import.meta.url)),
            },
          });
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://3dmodelfileconverter.com',
  trailingSlash: 'never',
  integrations: [
    isolateViteCacheByCommand(),
    react(),
    sitemap({
      filter: (page) =>
        // Exclude duplicate alias pages and error pages from sitemap
        !page.includes('/about-us') &&
        !page.includes('/contact-us') &&
        !page.includes('/privacy-policy') &&
        !page.includes('/terms-and-conditions') &&
        !page.endsWith('/404') &&
        !page.endsWith('/500'),
    }),
  ],
  vite: {
    optimizeDeps: {
      include: [
        'three',
        'three/addons/loaders/STLLoader.js',
        'three/addons/loaders/OBJLoader.js',
        'three/addons/loaders/GLTFLoader.js',
        'three/addons/exporters/STLExporter.js',
        'three/addons/exporters/OBJExporter.js',
        'three/addons/exporters/GLTFExporter.js',
        'three/addons/utils/BufferGeometryUtils.js',
        'three/addons/modifiers/SimplifyModifier.js',
        'fflate',
      ],
    },
    plugins: [tailwindcss()],
    worker: {
      format: 'es',
    },
  },
});
