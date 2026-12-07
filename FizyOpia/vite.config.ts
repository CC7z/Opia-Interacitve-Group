import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Hem doğrudan `index.html` (file:// veya statik klasör yayını) açıldığında,
 * hem `dist/` klasörü deploy edildiğinde, hem de `npm run dev` (Vite HMR)
 * çalıştırıldığında internetsiz %100 sorunsuz çalışmasını sağlayan hibrit dağıtım eklentisi.
 */
function fizyopiaUniversalDeployPlugin(): Plugin {
  return {
    name: 'fizyopia-universal-deploy',
    transformIndexHtml(html, ctx) {
      if (ctx.server) {
        return html
          .replace(
            /<link[^>]*href="\.\/assets\/fizyopia-bundle\.css"[^>]*>\s*/g,
            ''
          )
          .replace(
            /<script[^>]*src="\.\/assets\/fizyopia-bundle\.js"[^>]*><\/script>/g,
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

      fs.mkdirSync(rootAssetsDir, { recursive: true });
      for (const file of fs.readdirSync(distAssetsDir)) {
        fs.copyFileSync(
          path.join(distAssetsDir, file),
          path.join(rootAssetsDir, file)
        );
      }

      const standaloneHtml = `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <title>FizyOpia | K-12 İnteraktif Fizik ve STEM Laboratuvarı</title>
    <link rel="stylesheet" href="./assets/fizyopia-bundle.css" />
  </head>
  <body class="antialiased overflow-hidden select-none">
    <div id="root"></div>
    <script defer src="./assets/fizyopia-bundle.js"></script>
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
  plugins: [react(), tailwindcss(), fizyopiaUniversalDeployPlugin()],
  server: {
    port: 4000,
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
        name: 'FizyOpiaApp',
        entryFileNames: 'assets/fizyopia-bundle.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/fizyopia-bundle.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
