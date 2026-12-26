const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  if (!/^\/(index\.html|(src|data)\/[a-z]+\.(css|js))$/.test(file)) return res.writeHead(404).end();
  const mime = { html: 'text/html', css: 'text/css', js: 'text/javascript' }[file.split('.').pop()];
  try {
    const data = await readFile(join(__dirname, '..', file));
    res
      .writeHead(200, { 'Content-Type': mime + '; charset=utf-8', 'Cache-Control': 'no-store' })
      .end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log('WortTakt http://127.0.0.1:' + port));
