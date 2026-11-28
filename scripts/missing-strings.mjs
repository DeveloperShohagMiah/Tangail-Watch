import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const { dictionaries } = await import(pathToFileURL(path.resolve('client/src/locales/index.js')).href);
const known = new Set(Object.keys(dictionaries));
const root = path.resolve('client/src');
const skip = new Set(['locales', 'components/ui', 'hooks', 'context', 'utils', 'lib', 'app', 'features', 'main.jsx', 'App.jsx']);
const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(root, path.join(dir, entry.name)).replaceAll('\\', '/');
    if (skip.has(rel) || skip.has(rel.split('/')[0])) continue;
    if (entry.isDirectory()) walk(path.join(dir, entry.name));
    else if (/\.(jsx|js)$/.test(entry.name)) files.push(path.join(dir, entry.name));
  }
};
walk(root);

const found = new Map();
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/>\s*([A-Za-z][^<>{}]{3,250}?)\s*</g)) {
    const value = m[1].trim();
    if (!known.has(value) && value.length > 3 && !/^(bg-|text-|border-|flex|grid|absolute|relative|inline|hidden|w-|h-|p-|m-|rounded|shadow)/.test(value) && !value.includes('=>') && !value.includes('[')) {
      if (!found.has(value)) found.set(value, new Set());
      found.get(value).add(path.relative(root, file).replaceAll('\\', '/'));
    }
  }
  for (const m of text.matchAll(/\b(?:label|placeholder|title|description|alt|aria-label|eyebrow|message)="([A-Za-z][^"]{3,150})"/g)) {
    const value = m[1].trim();
    if (!known.has(value) && !found.has(value)) { found.set(value, new Set()); found.get(value).add(path.relative(root, file).replaceAll('\\', '/')); }
  }
}
console.log([...found.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([v, f]) => `${v}\t${[...f].join(',')}`).join('\n'));
