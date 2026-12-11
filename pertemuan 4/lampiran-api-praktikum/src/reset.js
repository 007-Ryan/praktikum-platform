import { defaultDataFile, readFixture, save } from './store.js';
// Hentikan server terlebih dahulu: state server masih menyimpan salinan data lama.
if (!process.argv.includes('--yes')) {
  console.error('Hentikan server, lalu npm run reset -- --yes untuk mengganti data lokal dengan fixture.');
  process.exitCode = 1;
} else {
  save(process.env.DATA_FILE || defaultDataFile, readFixture());
  console.log('Database JSON praktikum dikembalikan ke fixture. Nyalakan ulang server.');
}
