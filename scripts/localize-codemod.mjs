import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const locales = await import(pathToFileURL(path.resolve('client/src/locales/index.js')).href);
const dictionaries = locales.dictionaries;
const keys = Object.keys(dictionaries).filter((key) => key.length > 1).sort((a, b) => b.length - a.length);
const keySet = new Set(keys);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const root = path.resolve('client/src');
const dirs = [
  'components/common', 'components/forms', 'components/layout', 'components/maps',
  'components/reports', 'layouts', 'pages', 'routes/ProtectedRoute.jsx', 'App.jsx',
];
const files = [];
for (const dir of dirs) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) continue;
  if (fs.statSync(full).isFile()) files.push(full);
  else {
    const walk = (directory) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const nested = path.join(directory, entry.name);
        if (entry.isDirectory()) walk(nested);
        else if (/\.jsx$/.test(entry.name)) files.push(nested);
      }
    };
    walk(full);
  }
}

let totalWrapped = 0;
const report = [];

for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  const before = text;
  let count = 0;

  // 1. JSX text nodes that exactly match a dictionary key.
  text = text.replace(/>\s*([^<>{}]+?)\s*</g, (match, inner) => {
    const value = inner.trim();
    if (!keySet.has(value)) return match;
    count += 1;
    return `>{t(${JSON.stringify(value)})}<`;
  });

  // 2. Common JSX string attributes.
  text = text.replace(/\b(label|placeholder|title|description|alt|aria-label|tooltip|message)="([^"\n]+)"/g, (match, attr, value) => {
    if (!keySet.has(value)) return match;
    count += 1;
    return `${attr}={t(${JSON.stringify(value)})}`;
  });

  // 3. Exact string literals in JS/JSX expressions (skip already-wrapped ones).
  for (const key of keys) {
    const pattern = new RegExp(`(["'])${escapeRegex(key)}\\1`, 'g');
    text = text.replace(pattern, (match, quote, offset, whole) => {
      const prefix = whole.slice(Math.max(0, offset - 2), offset);
      if (prefix === 't(' || prefix === 't(\n') return match;
      count += 1;
      return `t(${JSON.stringify(key)})`;
    });
  }

  if (text !== before) {
    // Module-level fallback `t` plus context hook for re-rendering.
    if (text.includes('t(')) {
      const addT = !text.includes("from '@/utils/localization.js'");
      const addHook = !text.includes("from '@/hooks/useLanguage.js'");
      if (addT || addHook) {
        const importEnd = [...text.matchAll(/^import .*;\s*$/gm)].at(-1);
        const insertAt = importEnd ? importEnd.index + importEnd[0].length : 0;
        const imports = `${addT ? "\nimport { t } from '@/utils/localization.js';" : ''}${addHook ? "\nimport { useLanguage } from '@/hooks/useLanguage.js';" : ''}`;
        text = text.slice(0, insertAt) + imports + text.slice(insertAt);
      }
    }

    // Add useLanguage() to capitalized components whose body uses t().
    const fnPattern = /(?:export default\s+)?function\s+([A-Z]\w*)\s*\([^)]*\)\s*\{|(?:const|let)\s+([A-Z]\w*)\s*=\s*\([^)]*\)\s*=>\s*\{/g;
    let match;
    const insertions = [];
    while ((match = fnPattern.exec(text))) {
      const open = text.indexOf('{', match.index + match[0].length - 1);
      if (open < 0) continue;
      let depth = 0;
      let end = open;
      for (; end < text.length; end += 1) {
        if (text[end] === '{') depth += 1;
        else if (text[end] === '}') {
          depth -= 1;
          if (depth === 0) break;
        }
      }
      const body = text.slice(open, end);
      if (body.includes('t(') && !body.includes('const { t } = useLanguage()')) {
        insertions.push(open + 1);
      }
    }
    for (const at of insertions.reverse()) {
      text = text.slice(0, at) + '\n  const { t } = useLanguage();' + text.slice(at);
    }

    fs.writeFileSync(file, text);
    totalWrapped += count;
    report.push(`${path.relative(root, file).replaceAll('\\', '/')}: ${count}`);
  }
}

console.log(`Wrapped ${totalWrapped} strings across ${report.length} files`);
console.log(report.join('\n'));
