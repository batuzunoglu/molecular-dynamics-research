import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ACADEMY_DIR = path.join(ROOT, 'academy');
const GAMES_DIR = path.join(ROOT, 'games');
const KATEX_DIR = path.join(ROOT, 'node_modules', 'katex', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function parsePort() {
  const idx = process.argv.indexOf('--port');
  if (idx !== -1 && process.argv[idx + 1] !== undefined) {
    const parsed = Number(process.argv[idx + 1]);
    if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
  }
  if (process.env.PORT !== undefined) {
    const parsed = Number(process.env.PORT);
    if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
  }
  return 4173;
}

async function resolveSafeFile(baseDir, relPath) {
  const clean = decodeURIComponent(relPath.split('?')[0]);
  const target = path.resolve(baseDir, `.${clean.startsWith('/') ? clean : `/${clean}`}`);
  const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : `${baseDir}${path.sep}`;
  if (target !== baseDir && !target.startsWith(baseWithSep)) {
    return null;
  }
  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      const indexFile = path.join(target, 'index.html');
      await fs.access(indexFile);
      return indexFile;
    }
    if (stat.isFile()) return target;
  } catch {
    return null;
  }
  return null;
}

async function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  res.end(data);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = reqUrl.pathname;

    if (pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === '/api/health') {
      let gameAnythingAvailable = false;
      let katexAvailable = false;
      try {
        await fs.access(path.join(GAMES_DIR, 'lesson-01-phase-space', 'game', 'index.html'));
        gameAnythingAvailable = true;
      } catch {}
      try {
        await fs.access(path.join(KATEX_DIR, 'katex.min.js'));
        katexAvailable = true;
      } catch {}

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          ok: true,
          academy: 'Molecular Dynamics Academy',
          activeLesson: '01',
          gameAnythingAvailable,
          katexAvailable,
        }),
      );
      return;
    }

    if (pathname.startsWith('/games/')) {
      const rel = pathname.slice('/games'.length);
      const file = await resolveSafeFile(GAMES_DIR, rel);
      if (file) {
        await serveFile(res, file);
        return;
      }
    } else if (pathname.startsWith('/vendor/katex/')) {
      const rel = pathname.slice('/vendor/katex'.length);
      const file = await resolveSafeFile(KATEX_DIR, rel);
      if (file) {
        await serveFile(res, file);
        return;
      }
    } else {
      const rel = pathname === '/' ? '/index.html' : pathname;
      const file = await resolveSafeFile(ACADEMY_DIR, rel);
      if (file) {
        await serveFile(res, file);
        return;
      }
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Server Error: ${err.message}`);
  }
});

const port = parsePort();
server.listen(port, '127.0.0.1', () => {
  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  console.log(`ACADEMY_URL=http://127.0.0.1:${actualPort}`);
  console.log(`Molecular Dynamics Academy running at http://127.0.0.1:${actualPort}`);
});
