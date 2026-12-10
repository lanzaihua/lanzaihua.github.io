import { cp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BANK_PARTS, BANK_PATH } from '../infrastructure/cloudflare-site/index.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'dist-pages');
const target = join(root, 'dist-cloudflare');
const limit = 25 * 1024 ** 2;
const sourceBank = await readFile(join(source, BANK_PATH));
const partSize = Math.ceil(sourceBank.length / BANK_PARTS.length);
if (!partSize || partSize > limit) throw new Error('Cloudflare bank fallback parts exceed the asset size limit.');

await rm(target, {recursive: true, force: true});
const legacySource = join(source, BANK_PATH);
await cp(source, target, {
  recursive: true,
  filter: file => file !== legacySource,
});
await Promise.all(BANK_PARTS.map((file, i) =>
  writeFile(join(target, file), sourceBank.subarray(i * partSize, (i + 1) * partSize))));

async function checkAssets(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) await checkAssets(file);
    else if (!entry.isFile() || (await stat(file)).size > limit) {
      throw new Error('Cloudflare asset invalid or too large: ' + file);
    }
  }
}
await checkAssets(target);
console.log('Cloudflare artifact ready; Pages and offline artifacts were not changed by packaging.');
