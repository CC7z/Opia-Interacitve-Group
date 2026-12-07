import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Hem doğrudan `index.html` (file:// veya statik klasör yayını) açıldığında,
 * hem `dist/` klasörü deploy edildiğinde, hem de `npm run dev` (Vite HMR)
 * çalıştırıldığında %100 internetsiz ve sorunsuz çalışan hibrit dağıtım eklentisi.
 */
function geoopiaUniversalDeployPlugin(): Plugin {
  return {
    name: 'geoopia-universal-deploy',
    transformIndexHtml(html, ctx) {
      if (ctx.server) {
        return html
          .replace(
            /<link[^>]*href="\.\/assets\/geoopia-bundle\.css"[^>]*>\s*/g,
            ''
          )
          .replace(
            /<script[^>]*src="\.\/assets\/geoopia-bundle\.js"[^>]*><\/script>/g,
            '<script type="module" src="/src/main.tsx"></script>'
          );
      }
      return html;
    },
    closeBundle() {
      const rootDir = process.cwd();
      const distDir = path.resolve(rootDir, 'dist');
      const distAssetsDir = path.resolve(distDir, 'assets');
      const rootAssetsDir = path.resolve(rootDir, 'assets');

      if (!fs.existsSync(distAssetsDir)) return;

      // 1. Kök dizindeki `./assets` klasörünü güncelle (file:// ve doğrudan statik klasör deploy için)
      fs.mkdirSync(rootAssetsDir, { recursive: true });
      for (const file of fs.readdirSync(distAssetsDir)) {
        fs.copyFileSync(
          path.join(distAssetsDir, file),
          path.join(rootAssetsDir, file)
        );
      }

      // 2. Hem `dist/index.html` hem de kök `./index.html` dosyasını file:// uyumlu yaz
      const standaloneHtml = `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <title>GeOpia | İnteraktif Matematik ve Geometri Laboratuvarı</title>
    <link rel="stylesheet" href="./assets/geoopia-bundle.css" />
  </head>
  <body class="antialiased overflow-hidden select-none">
    <div id="root"></div>
    <script defer src="./assets/geoopia-bundle.js"></script>
  </body>
</html>
`;

      fs.writeFileSync(path.join(distDir, 'index.html'), standaloneHtml, 'utf-8');
      fs.writeFileSync(path.join(rootDir, 'index.html'), standaloneHtml, 'utf-8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), geoopiaUniversalDeployPlugin()],
  server: {
    port: 4002,
    host: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 10485760,
    rollupOptions: {
      input: path.resolve(process.cwd(), 'src/main.tsx'),
      output: {
        format: 'iife',
        name: 'GeoOpiaApp',
        entryFileNames: 'assets/geoopia-bundle.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/geoopia-bundle.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
