# Backend Praktikum — Mulai dari Sini

Paket backend berisi `package.json`, `package-lock.json`, `.env` konfigurasi lokal, `.env.example`, `src/`, `prisma/`, dan `test/`. Jalankan semua perintah npm berikut dari folder yang memuat **package.json backend**.

Jika mengunduh **ZIP backend terpisah**, kedua berkas package ada langsung pada tingkat utama hasil ekstraksi. ZIP ini juga menyertakan `compose.yaml` untuk MySQL. Jika mengunduh ZIP lengkap, buka folder `lampiran-kode-lengkap/backend/`; compose.yaml berada satu tingkat di atasnya.

## 1. Menyalakan MySQL lokal

Untuk ZIP backend terpisah, dari folder hasil ekstraksi:

```bash
docker compose up -d --wait
```

Jika memakai ZIP lengkap atau repository, dari folder backend:

```bash
docker compose -f ../compose.yaml up -d --wait
```

Pilih salah satu sesuai paket, bukan keduanya. Memerlukan Docker aktif; port MySQL host 3307 dan API 3000 harus tersedia.

## 2. Instalasi dan menjalankan API

Dari folder yang memuat package.json backend:

```bash
npm install
```

ZIP unduhan sudah menyertakan `.env` untuk database MySQL compose di localhost:3307, API port 3000, dan origin web localhost:5173. JWT_SECRET pada paket adalah contoh publik khusus latihan lokal; ganti dengan nilai acak jika aplikasi akan di-deploy.

Jika mengambil source melalui Git, `.env` memang tidak dilacak. Buat dari template dengan `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`), lalu isi JWT_SECRET acak minimal 32 karakter. Perintah pembuat nilai acak:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Nama berkas diawali titik sehingga dapat tersembunyi di file manager. Pada Finder macOS gunakan Cmd+Shift+. untuk menampilkannya.

```bash
npm run generate
npm run db:deploy
npm run db:seed
npm run dev
```

Terminal kedua:

```bash
curl -i http://localhost:3000/api/v1/health
curl -s http://localhost:3000/api/v1/jadwal
```

Seed database baru berisi 3 akun, 6 jadwal, dan 2 pendaftaran fiktif. Admin: `2026001/admin123`; mahasiswa: `2026002/mhs123` atau `2026003/mhs123`. Tidak ada koneksi ke API kampus.

## 3. Pengujian

```bash
npm test
```

Test MySQL nyata dilewati kecuali RUN_DB_TESTS=1 diaktifkan pada database latihan yang sudah dimigrasi. Contoh macOS/Linux: `RUN_DB_TESTS=1 npm test`.

Jika npm mengeluh tidak menemukan package.json, periksa lokasi terminal dengan `pwd` (macOS/Linux) atau `Get-Location` (PowerShell), lalu masuk ke folder backend yang benar. Nama berkas yang dipakai npm adalah **package.json**, bukan package-json. Lockfile tidak menggantikan package.json; keduanya disertakan pada arsip.
