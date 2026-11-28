import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

function walk(dir) {
  return readdirSync(dir).flatMap(function (name) {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : (/\\.(m?js)$/.test(name) ? [full] : []);
  });
}

for (const file of walk(new URL('../src', import.meta.url).pathname.replace(/^\\/([A-Za-z]:)/, '$1'))) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
console.log('worker syntax check passed');
