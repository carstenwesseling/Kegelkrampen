// Statischer Build für Hostinger: `vite build` -> dist/
// Die Skripte in index.html sind klassische <script src> (keine ES-Module); Vite bündelt sie nicht.
// Deshalb werden js/, img/ und dokumente/ unverändert nach dist kopiert.
import { cpSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

const STATIC_DIRS = ['js', 'img', 'dokumente'];

export default {
  build: {
    outDir: 'dist', emptyOutDir: true,
    // Mehrere Seiten: neben der App auch Impressum und Datenschutzerklärung (eigene HTML-Dateien).
    rollupOptions: { input: { main: resolve('index.html'), impressum: resolve('impressum.html'), datenschutz: resolve('datenschutz.html') } }
  },
  plugins: [{
    // Cache-Busting: an jedes lokale <script src="js/…"> den Inhalts-Hash hängen (?v=…). Nach einem Deploy
    // laden Browser und CDN so die neue Fassung, statt eine alte aus dem Cache zu nehmen.
    name: 'script-version',
    transformIndexHtml: {
      order: 'post',
      handler: html => html.replace(/(<script[^>]*\ssrc=")(js\/[^"?]+\.js)(")/g, (m, a, src, b) =>
        existsSync(src) ? a + src + '?v=' + createHash('md5').update(readFileSync(src)).digest('hex').slice(0, 10) + b : m)
    }
  }, {
    name: 'copy-static-dirs',
    apply: 'build',
    closeBundle() {
      for (const dir of STATIC_DIRS) {
        if (existsSync(dir)) cpSync(resolve(dir), resolve('dist', dir), { recursive: true });
      }
    }
  }]
};
