# Lampiran Kode Lengkap — Pertemuan 4–16

Implementasi lanjutan dari konsep Pertemuan 1–3: akun dan jadwal disimpan di MySQL, API dipakai web Svelte dan Flutter. Lampiran P2/P3 tetap tersedia untuk mempelajari versi sebelumnya. Lampiran ini merupakan implementasi akhir; modul pertemuan menjelaskan bagian yang dipelajari bertahap.

## Pilih paket unduhan

| Unduhan | Letak package.json dan package-lock.json setelah diekstrak | Cara mulai |
|---|---|---|
| [Backend + database MySQL](/downloads/praktikum-backend.zip) | Langsung di folder utama hasil ekstraksi | Buka terminal di folder tersebut, baca README.md, lalu npm install |
| [Web Svelte](/downloads/praktikum-web.zip) | Langsung di folder utama hasil ekstraksi | Buka terminal di folder tersebut, lalu npm install |
| [Seluruh kode + Flutter + placeholder](/downloads/praktikum-kode-lengkap.zip) | Di dalam lampiran-kode-lengkap/backend/ dan lampiran-kode-lengkap/web/ | Masuk ke folder aplikasi atau gunakan perintah --prefix pada panduan di bawah |

Nama berkas yang benar adalah **package.json** dan **package-lock.json**. Pada ZIP lengkap, folder paling luar tidak mempunyai package.json karena berisi beberapa aplikasi yang diinstal terpisah. Kedua berkas ada di folder backend dan web seperti berikut:

```text
hasil-ekstraksi/
├── lampiran-api-praktikum/
└── lampiran-kode-lengkap/
    ├── backend/
    │   ├── package.json
    │   ├── package-lock.json
    │   └── README.md
    └── web/
        ├── package.json
        ├── package-lock.json
        └── README.md
```

**Perintah pada halaman ini memakai ZIP lengkap/repository.** Jika mengunduh backend atau web terpisah, ikuti README.md yang berada di folder hasil ekstraksinya; semua perintah npm dijalankan langsung dari folder yang memuat package.json.

Arsip lengkap juga memuat workflow CI; untuk membangun situs modul gunakan repository lengkap. Maintainer memperbarui seluruh arsip dari root repo dengan `python3 scripts/package-praktikum.py`.

## Konfigurasi .env pada unduhan

ZIP backend, web, dan kode lengkap sudah menyertakan **.env siap untuk praktikum lokal**, beserta .env.example. File ini dibuat dari template oleh pembuat arsip, bukan menyalin .env pribadi maintainer. Backend memakai database compose localhost:3307 dan API port 3000; web memakai API localhost:3000/api/v1.

JWT_SECRET dalam .env unduhan merupakan contoh publik khusus latihan lokal. Ganti dengan nilai acak sebelum deployment. Source Git hanya melacak .env.example, sehingga pengguna Git perlu menyalin template dan mengisi secret seperti langkah di bawah. Pengguna ZIP dapat langsung menggunakan .env yang disertakan dan melewati langkah penyalinan template.

Berkas .env dapat tersembunyi di file manager karena namanya diawali titik. Pada Finder macOS gunakan Cmd+Shift+. untuk menampilkannya.

## Prasyarat

- Node.js 24 LTS, npm, Git.
- Docker Engine aktif dengan Docker Compose v2, atau MySQL 8.4 lokal.
- Flutter stable dengan Dart >=3.4 untuk menjalankan mobile. Periksa `flutter doctor` dan `flutter devices`.
- Port 3000 untuk API, 5173 untuk satu client web, 3307 untuk database latihan.

Semua perintah berikut dimulai dari **root repository**, kecuali ada `cd`. Jangan menjalankan backend P3 dan backend lampiran ini bersamaan pada port 3000.

## Mengapa menggunakan npm install?

Panduan utama memakai `npm install` untuk menyiapkan dependensi saat praktikum. Jalankan di folder yang berisi `package.json`, atau gunakan `--prefix` seperti pada contoh web. Jika `package-lock.json` tersedia dan cocok, npm menggunakan versi yang tercatat di sana. Jika lockfile belum ada atau tidak sesuai dengan kebutuhan pada `package.json`, npm dapat membuat atau memperbaruinya.

| Perintah | Kapan dipakai | Perilaku penting |
|---|---|---|
| `npm install` | Setup lokal dan pengembangan praktikum | Dapat membuat/memperbarui lockfile; juga dapat menambah paket dengan menyebut nama paket |
| `npm ci` | Instalasi bersih yang mengikuti lockfile, termasuk workflow CI | Wajib ada lockfile yang sesuai; menghapus node_modules yang ada dan tidak mengubah package.json/lockfile |

Arsip kode menyertakan lockfile backend dan web, sehingga kedua cara instalasi dapat digunakan. Saat menyusun proyek sendiri atau menambah dependensi, gunakan `npm install`. Setelah mengubah dependensi, commit `package.json` beserta `package-lock.json`. Tidak perlu menjalankan kedua perintah berturut-turut.

Rujukan: [npm install](https://docs.npmjs.com/cli/commands/npm-install) dan [npm ci](https://docs.npmjs.com/cli/commands/npm-ci).

## 1. Database

```bash
cd lampiran-kode-lengkap
docker compose up -d --wait
cd ..
```

Compose menyimpan data dalam volume dan membatasi port database ke localhost. Kredensialnya untuk latihan lokal. Jika memakai MySQL lokal, buat database dan pengguna sendiri lalu ubah DATABASE_URL. Jika mengembangkan migrasi baru dengan `migrate dev`, pengguna development memerlukan izin membuat shadow database atau konfigurasi shadow database terpisah. Menjalankan migrasi yang tersedia dengan `db:deploy` tidak memerlukan pembuatan shadow database.

## 2. Backend

Pengguna ZIP sudah mendapatkan .env konfigurasi lokal. Jika memakai source Git, buat .env terlebih dahulu dari root repository:

```bash
cp lampiran-kode-lengkap/backend/.env.example lampiran-kode-lengkap/backend/.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Untuk source Git, isi JWT_SECRET di backend/.env dengan nilai acak yang dicetak sebelum melanjutkan. Langkah penyalinan ini tidak diperlukan untuk ZIP unduhan.

```bash
cd lampiran-kode-lengkap/backend
npm install
npm run generate
npm run db:deploy
npm run db:seed
npm run dev
```

Server menolak secret placeholder dan menunggu koneksi database sebelum listen. Buka terminal lain:

```bash
curl -i http://localhost:3000/api/v1/health
```

Hasil: `200` dengan `{"status":"ok"}`. Login lokal: ADMIN `2026001/admin123`, MAHASISWA `2026002/mhs123` dan `2026003/mhs123`. Ganti akun demo sebelum penggunaan publik. Seed upsert tidak mereset akun yang sudah ada.

Migrasi awal sudah tersedia dalam `backend/prisma/migrations/`. Untuk mengubah schema saat development, dari folder backend gunakan `npm run db:migrate -- --name deskripsi_perubahan`, lalu commit SQL migrasinya. Gunakan `db:deploy` untuk menerapkan migrasi di staging/produksi. Jangan mengganti migrasi dengan db push saat menyerahkan proyek.

## 3. Web Svelte

ZIP sudah memuat .env web. Untuk source Git, salin template terlebih dahulu: `cp lampiran-kode-lengkap/web/.env.example lampiran-kode-lengkap/web/.env`.

Dari root repository, di terminal lain:

```bash
npm --prefix lampiran-kode-lengkap/web install
npm --prefix lampiran-kode-lengkap/web run dev
```

Buka `http://localhost:5173`. Admin membuat jadwal; mahasiswa mendaftar dan membatalkan pendaftaran. Seed pada database baru membuat enam jadwal dan dua pendaftaran contoh, termasuk satu kelas penuh untuk menguji 409. Token disimpan di memori dan hilang saat refresh. Untuk mengganti API, isi VITE_API_URL lalu restart Vite. WEB_ORIGIN di backend harus cocok dengan origin browser, termasuk port.

```bash
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
```

Build menghasilkan `web/dist/` untuk hosting statis. URL VITE_API_URL masuk ke aset saat build, sehingga isi URL HTTPS tujuan sebelum build rilis.

## 4. Flutter

Source Flutter menyertakan `lib/`, `pubspec.yaml`, dan test. Buat scaffolding platform menggunakan SDK lokal di folder sementara (contoh macOS/Linux):

```bash
flutter create --platforms=android,web --project-name praktikum_mobile /tmp/praktikum-mobile-shell
cp -R /tmp/praktikum-mobile-shell/android lampiran-kode-lengkap/mobile/
cp -R /tmp/praktikum-mobile-shell/web lampiran-kode-lengkap/mobile/
cd lampiran-kode-lengkap/mobile
flutter pub get
flutter analyze
flutter test
```

Gunakan lokasi folder sementara yang belum ada. Di Windows pilih folder sementara Windows, lalu salin folder android dan web melalui Explorer atau PowerShell. Salin hanya kedua folder platform; pertahankan lib, pubspec, dan test lampiran. Scaffolding tidak diperlukan untuk menjalankan test unit atau analyze.

Chrome, setelah server Svelte dimatikan agar port 5173 bebas:

```bash
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

Emulator Android:

```bash
flutter run -d ID_EMULATOR --dart-define=API_URL=http://10.0.2.2:3000/api/v1
```

Ganti ID_EMULATOR dari `flutter devices`. Tambahkan permission internet pada `android/app/src/main/AndroidManifest.xml`, sebagai anak langsung `<manifest>` sebelum `<application>`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

Untuk HTTP lokal pada **debug saja**, isi `android/app/src/debug/AndroidManifest.xml` dengan manifest overlay berikut (atau gabungkan dengan isi yang sudah ada):

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <application android:usesCleartextTraffic="true" />
</manifest>
```

Gunakan HTTPS pada release; pengecualian debug tidak ikut release. HP fisik memakai IP LAN komputer, bukan localhost atau 10.0.2.2. Untuk Flutter web di port lain, ubah WEB_ORIGIN di backend lalu restart. API_URL menyertakan `/api/v1`, tanpa slash penutup.

Mobile menyediakan login, pencarian maksimal 100 hasil, daftar, batal, dan logout. Pengelolaan jadwal admin tersedia pada web. Token mobile juga hanya di memori; tidak ada refresh token maupun sinkronisasi realtime.

## 5. Verifikasi

Lihat [hasil pemeriksaan lokal dan batas validasinya](./VERIFIKASI.md). Test MySQL, Flutter, dan demo lintas client belum dijalankan pada mesin penyusun; langkah di bawah disediakan untuk menjalankannya pada lingkungan lengkap.

Dari root repository, dengan API aktif dan seed sudah dijalankan:

```bash
node lampiran-kode-lengkap/scripts/demo.mjs
npm --prefix lampiran-kode-lengkap/backend test
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
```

`demo.mjs` menjalankan HTTP asli, membuat satu jadwal sementara, membuktikan hak akses dan alur daftar/batal, lalu menghapus jadwal tersebut. Skrip hanya ditujukan untuk database latihan.

Test backend standar memakai database pengganti untuk HTTP dan aturan bisnis. Test MySQL nyata **dilewati secara eksplisit** kecuali diaktifkan:

```bash
cd lampiran-kode-lengkap/backend
RUN_DB_TESTS=1 npm test
```

Jalankan pada database latihan yang sudah dimigrasi. Test MySQL membuktikan dua request untuk kursi terakhir hanya menghasilkan satu pendaftaran, data terbaca dari client lain, dan cascade bekerja. Workflow `.github/workflows/praktikum.yml` menyiapkan service MySQL untuk test ini. Flutter diuji dengan `flutter analyze` dan `flutter test` dari folder mobile.

## Data fiktif yang disediakan

`backend/prisma/fixtures.json` berisi 3 akun, 6 jadwal dengan ID 1001–1006, dan 2 pendaftaran contoh. Jadwal 1001 sudah diikuti Citra; jadwal 1002 kapasitas satu sudah penuh oleh admin. Enam jadwal membuat pagination web dapat langsung diuji. Akun tambahan: `2026003/mhs123` (Damar, mahasiswa).

`seed.js` memanggil `seedDemo` dalam `seed-data.js`. Hash password dibuat sebelum transaksi, lalu akun dan jadwal di-upsert tanpa menimpa field yang sudah ada. Pendaftaran contoh ditambahkan jika belum ada dan kelas masih punya kursi. Jalankan seed sebelum latihan dimulai; menjalankannya lagi dapat membuat kembali contoh yang sebelumnya dihapus. ID jadwal 1001–1006 dicadangkan untuk fixture. Untuk kondisi awal yang persis sama, gunakan database latihan baru tanpa menghapus pekerjaan kelompok lain.

Untuk Pertemuan 1–2, API placeholder port 4000 disertakan pada `lampiran-api-praktikum/` di arsip. Jalankan `node lampiran-api-praktikum/src/server.js` dari folder yang memuat lampiran tersebut. [Panduan API/database](../modul-praktikum/api-dan-database-praktikum.md) menjelaskan perbedaan placeholder JSON, backend array P2/P3, dan MySQL ini.

## Kontrak API

Semua path berikut relatif terhadap `/api/v1`.

| Method/path | Akses | Hasil |
|---|---|---|
| GET / | Publik | 200 welcome (belum memeriksa database) |
| GET /health | Publik | 200 jika database terhubung |
| POST /auth/register | Publik | 201 akun MAHASISWA; body nim, nama, password |
| POST /auth/login | Publik | 200 token dan user; body nim, password |
| GET /auth/me | Login | 200 profil tanpa hash password |
| GET /jadwal?q=&page=1&limit=10 | Publik | 200 data dan meta page/limit/total |
| GET /jadwal/:id | Publik | 200 data jadwal atau 404 |
| POST /jadwal | ADMIN | 201; body judul, kapasitas |
| PUT /jadwal/:id | ADMIN | 200; seluruh field judul, kapasitas wajib |
| DELETE /jadwal/:id | ADMIN | 204; pendaftaran ikut dihapus |
| POST /jadwal/:id/peserta | Login | 201; userId berasal dari token |
| DELETE /jadwal/:id/peserta/me | Login | 204 pembatalan milik sendiri |
| GET /peserta/me | Login | 200 pendaftaran beserta jadwal |

Input salah: 400. Token tidak ada/tidak valid: 401. Role tidak cukup: 403. Data hilang: 404. Duplikat/kapasitas penuh/konflik: 409. Error internal: 500 dengan pesan umum. Respons sukses umumnya membungkus data dengan `{ data }`, sedangkan login mengembalikan `{ token, user }`; helper client mengikuti bentuk ini.

JWT pada lampiran lengkap hanya menyimpan `sub`, `iat`, dan `exp`; middleware membaca role terbaru dari database. Token P3 tidak harus kompatibel. Logout client menghapus state lokal, bukan mencabut token server. Token yang telah diterbitkan tetap valid sampai satu jam jika belum kedaluwarsa dan akunnya masih ada.

## Peta source dan pembelajaran

| Lokasi | Tanggung jawab | Pertemuan |
|---|---|---|
| backend/prisma/schema.prisma, migrations/, seed.js | Struktur, relasi, SQL, akun latihan | 4 |
| backend/src/app.js, errors.js | Routing, input, CRUD, respons error | 5 |
| backend/src/jadwal-service.js | Kapasitas, transaksi, retry | 6 |
| backend/src/auth.js, test/ | JWT, izin, bukti otomatis | 7 |
| web/src/main.ts, lib/api.ts | Bootstrap UI dan HTTP | 8 |
| web/src/App.svelte | Login, CRUD, pencarian, pagination | 9–10 |
| mobile/lib/api.dart | Model dan client HTTP | 11–12 |
| mobile/lib/main.dart | Form, FutureBuilder, daftar/batal | 12–13 |
| scripts/demo.mjs, .github/workflows/praktikum.yml | Integrasi dan CI | 14–15 |
| README.md dan laporan hasil aktual | Setup ulang dan serah terima | 16 |

Modul lengkap ada pada [peta 16 pertemuan](../modul-praktikum/peta-16-pertemuan.md), dengan penjelasan kode per fungsi, perintah, hasil yang diharapkan, dan latihan verifikasi.

## Troubleshooting

| Gejala | Pemeriksaan dan perbaikan |
|---|---|
| Docker daemon tidak terhubung | Aktifkan Docker lalu ulangi compose; cek `docker compose ps` dari lampiran |
| Prisma P1001 / access denied | Cocokkan host, port 3307, akun, dan database pada DATABASE_URL |
| Prisma Client belum dibuat | Jalankan npm run generate dari backend setelah npm install |
| Secret placeholder ditolak | Isi JWT_SECRET acak minimal 32 karakter di backend/.env |
| Browser gagal, curl sukses | Cocokkan WEB_ORIGIN persis URL browser dan restart backend |
| Emulator gagal, browser sukses | Gunakan 10.0.2.2, permission INTERNET, dan overlay cleartext debug |
| Flutter memakai API lama | Jalankan ulang dengan --dart-define baru; nilai diisi saat compile |
| Daftar kosong | Jalankan seed pada database latihan; jika jadwal dihapus selama latihan, buat lagi melalui admin |
| Sesi hilang saat refresh | Perilaku contoh: token hanya disimpan di memori |
| Konflik kapasitas 409 | Muat ulang jumlah peserta; jangan mengulang POST tanpa memeriksa hasil |

Jangan commit .env, node_modules, output build, token, atau kredensial produksi. Kredensial compose dan akun seed adalah contoh lokal yang sengaja didokumentasikan. Lampiran ini belum mengimplementasikan rate limiting login, pemulihan akun, audit log, atau pencabutan sesi; siapkan sesuai kebutuhan sebelum membuka akses publik.
