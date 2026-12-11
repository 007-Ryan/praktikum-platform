# API dan Database untuk Seluruh Praktikum

Semua latihan memakai **API lokal dengan source yang disertakan** dan data fiktif. Tidak ada langkah yang memerlukan API operasional kampus. Setiap mahasiswa/kelompok menjalankan server dan database miliknya sendiri sehingga latihan tambah, ubah, hapus, serta simulasi error dapat diulang.

## Pilih layanan sesuai pertemuan

| Pertemuan | API/data | Base URL pada komputer | Source dan cara menjalankan |
|---|---|---|---|
| 1 | Welcome, echo, status HTTP; JSON otomatis | `http://localhost:4000` | [API placeholder lokal](../lampiran-api-praktikum/README.md) |
| 2: tugas HTTP/relasi sederhana | users dan posts, CRUD tersimpan di JSON | `http://localhost:4000` | API placeholder lokal yang sama |
| 2: implementasi routing | Jadwal dan peserta; array sementara | `http://localhost:3000/api/v1` | [Backend P2](../lampiran-kode-p2/README.md) |
| 3 | Jadwal, akun, login JWT, role; array sementara | `http://localhost:3000/api/v1` | [Backend P3](../lampiran-kode-p3/README.md) |
| 4–7 | User, Jadwal, Peserta; MySQL dan aturan transaksi | `http://localhost:3000/api/v1` | [Backend lengkap](../lampiran-kode-lengkap/README.md) |
| 8–10 | Svelte menggunakan backend dan MySQL yang sama | `http://localhost:3000/api/v1` | Backend lengkap + web Svelte |
| 11–13 | Flutter menggunakan backend dan MySQL yang sama | Emulator: `http://10.0.2.2:3000/api/v1` | Backend lengkap + mobile Flutter |
| 14–16 | Integrasi, pengujian, build dan demo | Backend lokal atau staging milik kelompok | Backend lengkap; data demo tetap fiktif |

Hanya satu dari backend P2, P3, atau lengkap yang boleh memakai port 3000 pada satu waktu. API placeholder port 4000 dapat hidup bersamaan. Port MySQL **3307** adalah koneksi database, bukan URL HTTP untuk browser.

## Unduh kode dan data

- [API awal: placeholder + source P2/P3](/downloads/praktikum-api-awal.zip).
- [Kode lengkap: API Express, MySQL, Svelte, Flutter, dan placeholder lokal](/downloads/praktikum-kode-lengkap.zip).
- [Backend dan database terpisah](/downloads/praktikum-backend.zip): package.json dan package-lock.json langsung di tingkat utama hasil ekstraksi.
- [Web Svelte terpisah](/downloads/praktikum-web.zip): package.json dan package-lock.json langsung di tingkat utama hasil ekstraksi.

ZIP juga menyertakan `.env` konfigurasi contoh lokal beserta `.env.example`; secret contoh bukan untuk deployment. Source Git hanya menyertakan template.

Ekstrak lalu jalankan perintah dari direktori yang memuat folder lampiran. Pemakaian API lokal tidak memerlukan internet setelah dependensi terpasang; instalasi npm/Flutter dan unduhan image MySQL pertama kali tetap memerlukan internet atau cache paket laboratorium.

## Mulai langsung: API tanpa instalasi paket

Dari root repository atau folder hasil ekstraksi:

```bash
node lampiran-api-praktikum/src/server.js
```

Terminal kedua:

```bash
curl -i http://localhost:4000/api/v1
curl -s http://localhost:4000/users/1
curl -s http://localhost:4000/posts/1
curl -s "http://localhost:4000/posts?userId=1"
curl -i http://localhost:4000/status/404
```

Fixture berisi tiga pengguna dan enam tulisan. `POST /posts` menyimpan data, `PUT/PATCH /posts/:id` mengubahnya, dan `DELETE /posts/:id` menghapusnya. GET ulang menunjukkan perubahan, termasuk sesudah restart. Endpoint `/get`, `/post`, `/put`, `/patch`, `/delete`, dan `/headers` hanya memantulkan request. `/status/500` menghasilkan error yang sengaja disimulasikan; tidak merusak database.

Bentuk data `posts`:

```json
{ "id": 1, "userId": 1, "title": "Mengenal HTTP", "body": "Catatan fiktif praktikum nomor 1." }
```

Source, kontrak endpoint, cara reset, dan file contoh `requests.http` dijelaskan dalam [README API placeholder](../lampiran-api-praktikum/README.md). Fixture lokal ini sengaja memiliki jumlah data terbatas dan mutasinya persisten; jangan memakai ekspektasi jumlah data atau mutasi semu dari layanan lain.

## Database MySQL siap latihan: Pertemuan 4–16

Lampiran lengkap menyediakan:

1. `compose.yaml`: MySQL 8.4 lokal dengan database bernama `praktikum` dan volume penyimpanan.
2. `backend/prisma/schema.prisma`: model User, Jadwal, Peserta, foreign key, dan constraint unik.
3. `backend/prisma/migrations/`: SQL untuk membuat tabel.
4. `backend/prisma/fixtures.json`: akun, enam jadwal, dan pendaftaran fiktif.
5. `backend/prisma/seed-data.js` dan `seed.js`: mengisi data melalui Prisma dan hashing password.
6. `backend/src/`: kode seluruh endpoint API, validasi, JWT, role, dan transaksi kapasitas.

Ikuti [setup lengkap](../lampiran-kode-lengkap/README.md) untuk konfigurasi secret, Docker, generate, migrasi, dan seed. Ringkasan perintah dari root repository:

```bash
cd lampiran-kode-lengkap
docker compose up -d --wait
cd backend
npm install
cp .env.example .env
# Isi JWT_SECRET dengan nilai acak sesuai README sebelum menyalakan server.
npm run generate
npm run db:deploy
npm run db:seed
npm run dev
```

Pada database baru, seed menghasilkan data berikut:

| Data | Isi contoh | Tujuan latihan |
|---|---|---|
| ADMIN | `2026001` / `admin123` | Tambah, ubah, hapus jadwal |
| MAHASISWA | `2026002` / `mhs123` | Login, pendaftaran milik sendiri, uji 403 |
| MAHASISWA kedua | `2026003` / `mhs123` | Uji berebut kursi dan data antar pengguna |
| Jadwal 1001 | Dasar HTTP dan Routing, kapasitas 20 | Contoh relasi; Citra sudah terdaftar |
| Jadwal 1002 | Kelas Contoh Penuh, kapasitas 1 | Admin sudah terdaftar; pengguna lain menerima 409 |
| Jadwal 1003–1006 | Validasi, transaksi, web, mobile | Pendaftaran baru, pencarian, pagination |

ID 1001–1006 dicadangkan untuk jadwal demo. Seed memakai upsert dengan update kosong agar field jadwal/akun yang telah diubah tidak ditimpa. Seed dapat menambah kembali data contoh yang hilang, sehingga jalankan sebelum latihan dimulai, bukan di tengah pengamatan pembatalan atau penghapusan. Pada database yang sudah diubah mahasiswa, jumlah data dapat berbeda dari kondisi awal. Buat database latihan baru untuk mengulang skenario awal tanpa menghapus pekerjaan lain.

### Endpoint backend lengkap

| Endpoint | Metode | Akses/kegunaan |
|---|---|---|
| `/api/v1` | GET | Welcome, menguji route aktif |
| `/api/v1/health` | GET | Memastikan koneksi database berhasil |
| `/api/v1/auth/register` | POST | Akun mahasiswa fiktif baru |
| `/api/v1/auth/login` | POST | Login dan token JWT |
| `/api/v1/auth/me` | GET | Profil pengguna dengan token |
| `/api/v1/jadwal` | GET | Daftar, pencarian, pagination |
| `/api/v1/jadwal/:id` | GET | Detail jadwal |
| `/api/v1/jadwal` | POST | Membuat jadwal sebagai admin |
| `/api/v1/jadwal/:id` | PUT/DELETE | Ubah/hapus sebagai admin |
| `/api/v1/jadwal/:id/peserta` | POST | Daftar memakai identitas token |
| `/api/v1/jadwal/:id/peserta/me` | DELETE | Batalkan pendaftaran sendiri |
| `/api/v1/peserta/me` | GET | Pendaftaran beserta jadwal |

Contoh dari terminal kedua:

```bash
curl -s http://localhost:3000/api/v1/health
curl -s "http://localhost:3000/api/v1/jadwal?page=1&limit=5"
curl -s http://localhost:3000/api/v1/jadwal/1001
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"nim":"2026002","password":"mhs123"}'
```

Salin token hasil login ke header `Authorization: Bearer TOKEN_ANDA` untuk endpoint terlindungi. Jangan mengirim token ke API placeholder/echo. `node lampiran-kode-lengkap/scripts/demo.mjs` menjalankan contoh terintegrasi memakai akun seed, membuat jadwal sementara, menguji daftar/batal, dan membersihkannya; backend serta MySQL harus aktif terlebih dahulu.

## Menyesuaikan template proyek

Template ATLAS adalah contoh domain laboratorium fiktif. Source yang siap dijalankan adalah lampiran P2/P3 atau lampiran lengkap. Fitur proposal seperti inventaris, WhatsApp, GraphQL, QR, nilai, dan peminjaman belum semuanya tersedia sebagai endpoint. Gunakan contoh untuk merancang lalu implementasikan sendiri di backend kelompok; jangan mengganti URL menjadi layanan kampus agar fitur tampak bekerja.

Pada template web, base API lokal menggunakan konfigurasi Vite; pada mobile gunakan `--dart-define=API_URL=...`. Gunakan URL emulator yang sesuai dan restart/build ulang setelah mengganti konfigurasi. Petunjuk platform serta CORS tersedia pada README masing-masing lampiran.

## Verifikasi dan pemulihan

```bash
node --test lampiran-api-praktikum/test/*.test.js
npm --prefix lampiran-kode-lengkap/backend test
```

Test placeholder memakai database JSON di folder sementara, termasuk bukti perubahan bertahan setelah restart. Test backend standar menggunakan database pengganti; aktifkan `RUN_DB_TESTS=1` dari direktori backend setelah MySQL dan migrasi siap untuk menguji database sungguhan. Hasil aktual dicatat dalam [catatan verifikasi](../lampiran-kode-lengkap/VERIFIKASI.md).

Untuk reset JSON, hentikan server lalu gunakan `npm --prefix lampiran-api-praktikum run reset -- --yes`. Backend P2/P3 direset dengan restart karena memakai array. Untuk MySQL, gunakan database latihan baru atau lakukan pemulihan dari backup; tidak ada tombol reset publik yang dapat menghapus data kelompok lain.
