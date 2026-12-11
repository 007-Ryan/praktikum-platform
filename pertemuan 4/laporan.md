# LAPORAN PRAKTIKUM PERTEMUAN 4
## Latihan Implementasi dan Verifikasi API, Database, dan Seed

**Nama:** Ryan Putra Pratama Agustin
**Mata Kuliah:** Pemrograman Berbasis Platform
**Pertemuan:** 4

---

## 1. Tujuan Praktikum

Praktikum ini bertujuan untuk memahami implementasi dan verifikasi aplikasi berbasis API dengan database MySQL. Pengujian dilakukan untuk memastikan data tetap tersimpan setelah API dimulai ulang, memahami hubungan antara Prisma Schema dan migrasi SQL, mengetahui perilaku proses seed ketika dijalankan berulang kali, serta memeriksa konfigurasi koneksi database.

## 2. Lokasi File yang Diperiksa

Beberapa file yang digunakan selama praktikum adalah:

1. `lampiran-kode-lengkap/backend/.env` â€” konfigurasi koneksi database dan API.
2. `lampiran-kode-lengkap/compose.yaml` â€” konfigurasi layanan MySQL menggunakan Docker.
3. `lampiran-kode-lengkap/backend/prisma/schema.prisma` â€” struktur model dan relasi database.
4. `lampiran-kode-lengkap/backend/prisma/migrations/202611180001_init/migration.sql` â€” perintah SQL untuk membuat tabel dan foreign key.
5. `lampiran-kode-lengkap/backend/prisma/seed.js` â€” menjalankan proses pengisian data awal.
6. `lampiran-kode-lengkap/backend/prisma/seed-data.js` â€” proses penyimpanan data awal ke database.
7. `lampiran-kode-lengkap/backend/prisma/fixtures.json` â€” data contoh pengguna, jadwal, dan peserta.

## 3. Langkah Implementasi dan Verifikasi

### 3.1 Menjalankan Database dan API

Database MySQL dijalankan menggunakan Docker Compose dengan perintah:

```bash
docker compose -f ../compose.yaml up -d --wait
```

Selanjutnya, dependensi dipasang menggunakan:

```bash
npm install
```

Prisma Client dibuat menggunakan:

```bash
npm run generate
```

Migrasi database dijalankan menggunakan:

```bash
npm run db:deploy
```

Setelah itu, data awal dimasukkan menggunakan:

```bash
npm run db:seed
```

API dijalankan menggunakan:

```bash
npm run dev
```

Hasilnya, database berhasil dijalankan, migrasi berhasil diterapkan, data awal berhasil dimasukkan, dan API berjalan pada port 3000.

### 3.2 Pengujian API dan Persistensi Data

Pemeriksaan API dilakukan melalui endpoint:

```bash
curl.exe -i http://localhost:3000/api/v1/health
```

Hasil pengujian menunjukkan respons HTTP 200 OK dengan status `ok`.

Selanjutnya, daftar jadwal diperiksa melalui:

```bash
curl.exe -s http://localhost:3000/api/v1/jadwal
```

API berhasil menampilkan enam data jadwal dengan ID 1001 sampai 1006.

Pengujian persistensi dilakukan dengan menghentikan API menggunakan Ctrl+C, kemudian menjalankannya kembali menggunakan `npm run dev`. Setelah API aktif kembali, login dilakukan menggunakan akun mahasiswa dengan NIM `2026002` dan password `mhs123`.

Hasilnya, login tetap berhasil setelah API dimulai ulang. Hal ini menunjukkan bahwa data akun tersimpan pada database dan tidak hanya bergantung pada array JavaScript di dalam aplikasi.

### 3.3 Pemeriksaan Foreign Key

Pemeriksaan dilakukan dengan membandingkan `schema.prisma` dan `migration.sql`.

Pada model `Peserta`, terdapat dua relasi:

- `jadwalId` mengacu pada kolom `id` di tabel `Jadwal`.
- `userId` mengacu pada kolom `id` di tabel `User`.

Kedua relasi tersebut sesuai dengan foreign key pada file migrasi SQL. Keduanya menggunakan aturan `ON DELETE CASCADE` dan `ON UPDATE CASCADE`.

Artinya, penghapusan data jadwal atau pengguna yang berhubungan dapat menghapus data peserta terkait secara otomatis. Selain itu, terdapat batasan unik untuk kombinasi `jadwalId` dan `userId` agar pengguna tidak terdaftar dua kali pada jadwal yang sama.

### 3.4 Pengujian Perubahan Nama pada Proses Seed

Pengujian dilakukan dengan mengubah nama akun NIM `2026002` pada `fixtures.json` dari `Citra Contoh` menjadi `Citra Contoh Diubah`.

Kemudian perintah `npm run db:seed` dijalankan kembali. Setelah itu, login dilakukan untuk memeriksa nama akun yang tersimpan.

Hasilnya, nama akun tetap `Citra Contoh`, meskipun nama pada file fixtures sudah diubah.

Hal tersebut terjadi karena fungsi `upsert` pada `seed-data.js` menggunakan:

```javascript
update: {},
create: user
```

Bagian `create` digunakan ketika akun belum tersedia, sedangkan `update: {}` membuat data akun yang sudah ditemukan tidak mengalami perubahan.

Setelah pengujian selesai, nama pada `fixtures.json` dikembalikan ke nilai awal, yaitu `Citra Contoh`.

### 3.5 Pemeriksaan Konfigurasi Koneksi Database

Pemeriksaan dilakukan dengan membandingkan `DATABASE_URL` pada `.env` dengan konfigurasi MySQL pada `compose.yaml`.

Hasil pemeriksaan menunjukkan bahwa username yang digunakan adalah `praktikum` dan nama database adalah `praktikum`. Password telah diisi pada kedua konfigurasi. API menggunakan host `localhost` dengan port `3307`.

Keberhasilan proses migrasi dan seed membuktikan bahwa koneksi database dapat berjalan dengan baik.

Apabila terjadi kesalahan `Access denied`, kesesuaian username dan password pada kedua konfigurasi perlu diperiksa. Docker volume tidak boleh langsung dihapus karena dapat menghilangkan data database yang tersimpan.

## 4. Tabel Pengujian

| No. | Kasus Pengujian | Langkah/Input | Hasil yang Diharapkan | Hasil Aktual | Bukti |
|---|---|---|---|---|---|
| 1 | Menjalankan MySQL | Menjalankan Docker Compose | Container MySQL aktif | Berhasil, container berstatus Healthy | 1 - docker mysql.png |
| 2 | Instalasi dependensi | `npm install` | Dependensi terpasang | Berhasil | 02-npm-install.png |
| 3 | Persetujuan skrip Prisma | Menyetujui tiga paket Prisma | Skrip paket diizinkan | Berhasil | 03-prisma-approve.png |
| 4 | Generate Prisma Client | `npm run generate` | Prisma Client terbentuk | Berhasil | 04-prisma-generate.png |
| 5 | Migrasi database | `npm run db:deploy` | Migrasi diterapkan | Berhasil | 05-migrasi-database.png |
| 6 | Pengisian data awal | `npm run db:seed` | Data contoh tersimpan | Berhasil | 6 - seed database.png |
| 7 | Menjalankan API | `npm run dev` | API aktif pada port 3000 | Berhasil | 07-api-running.png |
| 8 | Memeriksa endpoint | Memanggil health dan jadwal | API memberikan respons | HTTP 200 dan enam jadwal tampil | 08-pengujian-api.png |
| 9 | Login pertama | NIM 2026002 dan password mhs123 | Login berhasil | Berhasil | 9 - login berhasil.png |
| 10 | Login setelah restart | Menghentikan dan menjalankan kembali API, lalu login | Akun tetap dapat digunakan | Login berhasil | 10 - login setelah restart.png |
| 11 | Pemeriksaan schema | Memeriksa relasi model Peserta | Relasi sesuai struktur database | Dua relasi ditemukan | 11-prisma-schema.png |
| 12 | Pemeriksaan migrasi | Memeriksa foreign key pada SQL | Foreign key sesuai schema | Sesuai | 12-migrasi-foreign-key.png |
| 13 | Pengujian seed berulang | Mengubah nama fixtures dan menjalankan seed kembali | Nama akun lama tidak tertimpa | Nama tetap Citra Contoh | 13 - seed tidak menimpa nama.png |

## 5. Analisis Kode

### 5.1 Dari mana input fitur berasal dan di mana input diperiksa?

Input login berasal dari pengguna melalui request HTTP POST pada endpoint `/api/v1/auth/login`. Data yang dikirim berupa NIM dan password dalam format JSON.

Input diperiksa menggunakan `akunSchema` yang dibuat dengan Zod. NIM harus berupa angka dengan panjang 7 sampai 20 karakter, sedangkan password harus memiliki panjang minimal 6 dan maksimal 72 karakter.

Setelah validasi berhasil, sistem mencari pengguna berdasarkan NIM menggunakan `db.user.findUnique`. Password yang dimasukkan kemudian dibandingkan dengan password hash yang tersimpan menggunakan `bcrypt.compare`.

### 5.2 Fungsi apa yang mengubah data atau state dan kapan respons ditampilkan?

Pada proses seed, fungsi `seedDemo(db)` bertanggung jawab mengisi data awal ke database. Fungsi ini menggunakan transaksi Prisma melalui `db.$transaction`.

Data akun, jadwal, dan pendaftaran peserta diperiksa terlebih dahulu sebelum dibuat. Apabila akun atau jadwal sudah tersedia, bagian `update: {}` membuat data yang sudah ada tidak ditimpa.

Pada proses login, sistem tidak mengubah data akun. Sistem hanya memverifikasi identitas pengguna, membuat token JWT, kemudian mengirimkan respons JSON berisi token dan informasi pengguna melalui `res.json`.

### 5.3 Apa yang terjadi jika request gagal sebelum atau sesudah penyimpanan?

Pada proses seed, penggunaan `db.$transaction` membuat beberapa operasi database dijalankan dalam satu transaksi. Jika terjadi kegagalan sebelum transaksi berhasil diselesaikan, perubahan dalam transaksi dapat dibatalkan sehingga database tidak menyimpan sebagian hasil transaksi.

Pada proses login, apabila NIM tidak ditemukan atau password tidak cocok, sistem mengembalikan kesalahan HTTP 401 dengan pesan `NIM atau password salah`. Tidak ada perubahan data akun karena proses login hanya melakukan pemeriksaan dan pembuatan token.

## 6. Kesimpulan

Berdasarkan praktikum yang telah dilakukan, API berhasil dijalankan dan terhubung dengan database MySQL menggunakan Docker. Pengujian membuktikan bahwa akun tetap dapat digunakan setelah API dihentikan dan dijalankan kembali karena data tersimpan di database.

Pemeriksaan Prisma Schema dan migrasi SQL menunjukkan bahwa hubungan foreign key pada tabel Peserta telah sesuai. Pengujian seed juga membuktikan bahwa data akun yang sudah tersedia tidak ditimpa ketika proses seed dijalankan kembali karena bagian `update` pada fungsi upsert dikosongkan.

Selain itu, konfigurasi koneksi database telah diperiksa dan proses migrasi serta seed berhasil dijalankan. Dengan demikian, praktikum ini memberikan pemahaman mengenai persistensi data, relasi database, proses seed, validasi input, serta penanganan kegagalan transaksi dan request.

## 7. Lampiran Bukti Praktikum

Seluruh screenshot hasil pengujian disimpan pada folder `screenshot` di dalam direktori `pertemuan 4`.
