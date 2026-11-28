import fs from 'fs';
import path from 'path';

const root = path.resolve('client/src');
const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.jsx?$/.test(entry.name)) files.push(full);
  }
};
walk(root);

let fixed = 0;
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const seen = new Set();
  const output = lines.filter((line) => {
    if (!/^import .*;$/.test(line.trim())) return true;
    if (seen.has(line.trim())) { fixed += 1; return false; }
    seen.add(line.trim());
    return true;
  });
  if (output.length !== lines.length) fs.writeFileSync(file, output.join('\n'));
}
console.log(`Removed ${fixed} duplicate import lines`);
