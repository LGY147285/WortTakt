const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const read = (name) => readFileSync(join(__dirname, '..', name), 'utf8');
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => '<style>\n' + read(f) + '\n</style>')
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, f) => '<script>\n' + read(f).replace(/<\/script/gi, '<\\/script') + '\n</script>'
  );
const dest = join(__dirname, '..', 'dist');
mkdirSync(dest, { recursive: true });
const notices = ['LICENSE', 'LICENSE-icons'].map(read).join('\n').replaceAll('--', '—');
writeFileSync(join(dest, 'WortTakt.html'), html.replace('</body>', '<!--\n' + notices + '-->\n</body>'));
console.log('Built dist/WortTakt.html');
