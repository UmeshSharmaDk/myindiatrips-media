// Serves the static copy of myindiatrips.com. No framework, no database.
// Every old WordPress URL keeps the same path, e.g. /st_tour/kullu-manali-tour/.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'site');
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.eot': 'application/vnd.ms-fontobject', '.ico': 'image/x-icon',
  '.txt': 'text/plain', '.xml': 'application/xml',
};

function send(res, status, file, extraHeaders = {}) {
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  const cache = type.startsWith('text/html') ? 'no-cache' : 'public, max-age=604800';
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache, ...extraHeaders });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer((req, res) => {
  let url;
  try {
    url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end();
    return;
  }
  fs.stat(file, (err, st) => {
    if (!err && st.isFile()) return send(res, 200, file);
    if (!err && st.isDirectory()) {
      if (!url.endsWith('/')) {
        res.writeHead(301, { Location: url + '/' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '') }).end();
        return;
      }
      const index = path.join(file, 'index.html');
      if (fs.existsSync(index)) return send(res, 200, index);
    }
    send(res, 404, path.join(ROOT, '404.html'));
  });
});

if (require.main === module) server.listen(PORT, () => console.log(`myindiatrips.com copy on http://localhost:${PORT}`));
module.exports = server;
