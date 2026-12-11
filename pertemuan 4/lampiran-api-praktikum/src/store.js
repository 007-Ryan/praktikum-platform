import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const fixtureFile = new URL('../fixtures.json', import.meta.url);
export const defaultDataFile = new URL('../data/db.json', import.meta.url);
export const readFixture = () => JSON.parse(readFileSync(fixtureFile, 'utf8'));

export function save(file, data) {
  const path = file instanceof URL ? fileURLToPath(file) : String(file);
  mkdirSync(dirname(path), { recursive: true });
  // Temp file + rename mencegah berkas setengah tertulis pada proses tunggal ini.
  const temp = `${path}.tmp`;
  writeFileSync(temp, JSON.stringify(data, null, 2) + '\n');
  renameSync(temp, path);
}

export function openStore(file = defaultDataFile) {
  let data;
  try { data = JSON.parse(readFileSync(file, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error; // Jangan timpa database JSON yang rusak.
    data = readFixture(); save(file, data);
  }
  return { data, persist: () => save(file, data) };
}
