import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distRoot = path.join(root, 'dist-portals');
const downloadsDir = '/Users/kadirkesgin/Downloads';

const CORE_FILES = [
  'styles.css',
  'i18n.js',
  'tracks.js',
  'store.js',
  'ads.js',
  'portal-bridge.js',
  'multiplayer.js',
  'audio.js',
  'sprites.js',
  'game.js',
  'icon-192.png',
  'icon-512.png',
];

const PORTALS = [
  {
    name: 'crazygames',
    zipName: 'pixel-beat-jump-crazygames.zip',
    flattenAssets: true,
    unpackedDir: path.join(downloadsDir, 'pixel-beat-jump-crazygames'),
    headSnippet: `<script>window.PB_PORTAL="crazygames";</script>\n  <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>`,
    expectSdk: 'crazygames-sdk-v3.js',
  },
  {
    name: 'yandex',
    zipName: 'pixel-beat-jump-yandex.zip',
    headSnippet: `<script>window.PB_PORTAL="yandex";</script>\n  <script src="/sdk.js"></script>`,
    expectSdk: 'src="/sdk.js"',
  },
  {
    name: 'itchio',
    zipName: 'pixel-beat-jump-itchio.zip',
    headSnippet: `<script>window.PB_PORTAL="itchio";</script>`,
    expectSdk: 'PB_PORTAL="itchio"',
  },
];

fs.mkdirSync(distRoot, { recursive: true });
for (const portal of PORTALS) {
  fs.rmSync(path.join(distRoot, portal.name), { recursive: true, force: true });
}

for (const portal of PORTALS) {
  const outDir = path.join(distRoot, portal.name);
  const assetsOut = portal.flattenAssets ? outDir : path.join(outDir, 'assets');
  fs.mkdirSync(assetsOut, { recursive: true });

  for (const file of CORE_FILES) {
    fs.copyFileSync(path.join(root, file), path.join(outDir, file));
  }
  const assetsSrc = path.join(root, 'assets');
  for (const f of fs.readdirSync(assetsSrc)) {
    if (f.endsWith('.mp3')) {
      fs.copyFileSync(path.join(assetsSrc, f), path.join(assetsOut, f));
    }
  }

  if (portal.flattenAssets) {
    for (const jsFile of ['tracks.js', 'audio.js']) {
      const target = path.join(outDir, jsFile);
      const updated = fs.readFileSync(target, 'utf8').replaceAll("'assets/", "'");
      if (updated.includes("'assets/")) {
        throw new Error(`${portal.name}: 'assets/ reference remained in ${jsFile}`);
      }
      fs.writeFileSync(target, updated);
    }
  }

  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  // Strip web-only AdSense script, PWA script, manifest & canonical link
  html = html.replace(/<script[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>\s*/gi, '');
  html = html.replace(/<script[^>]*src="pwa\.js[^"]*"[^>]*><\/script>\s*/gi, '');
  html = html.replace(/<link[^>]*rel="manifest"[^>]*>\s*/gi, '');
  html = html.replace(/<link[^>]*rel="canonical"[^>]*>\s*/gi, '');

  // Strip local ?v= query strings
  html = html.replace(/\.(css|js)\?v=\d+/g, '.$1');

  // Inject portal flag + SDK in <head>
  html = html.replace('</head>', `  ${portal.headSnippet}\n</head>`);

  // Inject portal-bridge.js right after ads.js so PBAds is overridden before game.js instantiates it
  html = html.replace(
    /<script src="ads\.js"><\/script>/,
    '<script src="ads.js"></script>\n  <script src="portal-bridge.js"></script>'
  );

  // Sanity assertions before zipping
  if (html.includes('pagead2')) throw new Error(`${portal.name}: AdSense script leaked into HTML`);
  if (html.includes('pwa.js')) throw new Error(`${portal.name}: pwa.js leaked into HTML`);
  if (!html.includes(portal.expectSdk)) throw new Error(`${portal.name}: SDK tag missing`);
  if (!html.includes('portal-bridge.js')) throw new Error(`${portal.name}: portal-bridge.js missing`);

  fs.writeFileSync(path.join(outDir, 'index.html'), html);

  if (portal.unpackedDir) {
    fs.rmSync(portal.unpackedDir, { recursive: true, force: true });
    fs.cpSync(outDir, portal.unpackedDir, { recursive: true });
    console.log(`Unpacked ${portal.name} -> ${portal.unpackedDir}`);
  }

  const zipPath = path.join(downloadsDir, portal.zipName);
  fs.rmSync(zipPath, { force: true });
  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: outDir });

  const stats = fs.statSync(zipPath);
  const mb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`Built ${portal.zipName}: ${mb} MB -> ${zipPath}`);
}
