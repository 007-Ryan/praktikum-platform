# API Placeholder Lokal untuk Praktikum

API latihan mandiri dengan **database JSON fiktif**, source lengkap, tanpa dependensi npm dan tanpa akses ke server kampus. Memerlukan Node.js >=22; panduan kuliah memakai Node.js 24 LTS. Ini menyediakan subset endpoint untuk latihan, bukan salinan lengkap layanan publik tertentu.

## Menjalankan

Dari root repository atau folder hasil ekstraksi yang memuat `lampiran-api-praktikum/`:

```bash
node lampiran-api-praktikum/src/server.js
```

Alternatif dari root repository: `npm run api:dev`. Buka terminal kedua:

```bash
curl -i http://localhost:4000/api/v1
curl -s http://localhost:4000/users/1
curl -s "http://localhost:4000/posts?userId=1"
curl -i http://localhost:4000/status/404
curl -i http://localhost:4000/status/500
curl -s -X POST http://localhost:4000/post \
  -H 'Content-Type: application/json' -d '{"nama":"Citra","kelas":"TI"}'
```

`GET /api/v1` menghasilkan `200` dengan `status: true`, `message: Welcome to API v1`, dan penanda lingkungan praktikum lokal. `/status/404` dan `/status/500` sengaja menghasilkan status gagal; bukan berarti server rusak.

## Data awal dan penyimpanan

`fixtures.json` memuat **3 pengguna dan 6 tulisan**. Field `posts.userId` merujuk `users.id`. Seluruh nama, email domain `.test`, dan isi tulisan adalah contoh fiktif. Pengguna contoh dibaca saja; latihan mutasi dilakukan pada tulisan.

Saat pertama berjalan, server menyalin fixture ke `data/db.json`. Perubahan pada `/posts` benar-benar disimpan, sehingga GET sesudah POST/PUT/PATCH/DELETE memperlihatkan hasil dan data tetap ada setelah restart. Berkas `data/` diabaikan Git; setiap mahasiswa memiliki salinan sendiri. Tidak diperlukan MySQL pada Pertemuan 1. Database relasional MySQL tersedia pada lampiran lengkap mulai Pertemuan 4.

Untuk memulai ulang latihan dengan data awal, **hentikan server** menggunakan Ctrl+C, lalu jalankan:

```bash
npm --prefix lampiran-api-praktikum run reset -- --yes
node lampiran-api-praktikum/src/server.js
```

Reset hanya mengganti database JSON API placeholder lokal. Reset ini tidak memengaruhi MySQL atau layanan lain. Jangan menjalankan reset ketika server masih aktif karena server masih menyimpan data lama dalam memori.

## Endpoint

Base URL `http://localhost:4000`; jangan tambahkan `/api/v1` pada endpoint `/posts`, `/users`, atau echo.

| Method | Path | Hasil |
|---|---|---|
| GET | `/api/v1` atau `/api/v1/health` | 200 welcome/identitas API lokal |
| GET | `/users` dan `/users/1` | Array pengguna atau satu pengguna |
| GET | `/posts` dan `/posts/1` | Array tulisan atau satu tulisan |
| GET | `/posts?userId=1` | Tulisan yang dimiliki pengguna 1 |
| POST | `/posts` | 201, ID baru dibuat server dan data disimpan |
| PUT | `/posts/:id` | 200, mengganti userId, title, body; ketiganya wajib |
| PATCH | `/posts/:id` | 200, mengubah sebagian field |
| DELETE | `/posts/:id` | 204 tanpa body, menghapus tulisan |
| GET | `/get?nama=Citra` | 200 echo query dan header |
| GET | `/headers` | 200 header yang diterima server |
| POST/PUT/PATCH/DELETE | `/post`, `/put`, `/patch`, `/delete` sesuai method | 200 echo body JSON, tidak mengubah database |
| GET | `/status/:code` | Simulasi 200/201/204/400/401/403/404/409/500/503 |

Body untuk POST/PUT `/posts`:

```json
{ "userId": 1, "title": "Latihan lokal", "body": "Isi tulisan fiktif" }
```

Coba buat tulisan baru:

```bash
curl -i -X POST http://localhost:4000/posts \
  -H 'Content-Type: application/json' \
  -d '{"userId":1,"title":"Latihan lokal","body":"Isi fiktif"}'
# Salin id hasil respons; gunakan ID tersebut untuk GET/PUT/PATCH/DELETE berikutnya.
```

Field asing ditolak. `userId` harus merujuk pengguna yang tersedia. Body salah menghasilkan 400, ID tidak ditemukan menghasilkan 404, dan body lebih dari 64 KB menghasilkan 413. DELETE 204 tidak boleh diproses dengan `response.json()`.

## Web dan Flutter

Web memakai `http://localhost:4000`; emulator Android standar memakai `http://10.0.2.2:4000`. HP fisik memakai IP LAN komputer. Untuk HP fisik, bind ke jaringan lokal dengan `HOST=0.0.0.0 node lampiran-api-praktikum/src/server.js` pada macOS/Linux. PowerShell: set `$env:HOST='0.0.0.0'` lalu jalankan server. Gunakan jaringan praktikum sendiri dan data fiktif.

CORS mengizinkan browser mengakses data contoh ini. Pada Android, permission internet dan konfigurasi HTTP debug mengikuti panduan lampiran lengkap. API placeholder tidak menyediakan login/JWT; latihan autentikasi memakai backend P3 atau backend lengkap port 3000.

## Penjelasan source

- `src/server.js` membaca port/host dan menyalakan listener; port default 4000 agar dapat berjalan bersamaan dengan API jadwal port 3000.
- `src/app.js` memetakan URL/method, membaca JSON maksimal 64 KB, memvalidasi referensi userId, dan membentuk status/respons. Endpoint echo dan status tidak memanggil penyimpanan.
- `src/store.js` memuat JSON sekali saat startup. Mutasi menulis berkas sementara lalu rename secara sinkron pada satu proses.
- `src/reset.js` mengembalikan data ke fixture hanya setelah flag `--yes` diberikan.
- `test/api.test.js` memakai port dan direktori sementara, memeriksa kontrak HTTP serta restart/persistensi tanpa menyentuh database latihan mahasiswa.

Jalankan pengujian dari root repository:

```bash
node --test lampiran-api-praktikum/test/*.test.js
```

Batas implementasi: satu proses server per berkas JSON, tanpa authentication dan transaksi multi-proses. Untuk fitur login, kapasitas kelas, serta akses bersamaan gunakan Express–Prisma–MySQL pada lampiran lengkap. Jangan memasukkan data atau token layanan nyata ke endpoint echo karena header dan body ditampilkan kembali.

## Telusuri satu request sampai tersimpan

1. Client mengirim `POST /posts` dengan header Content-Type dan objek JSON. Callback `createServer` menerima `req` (input) serta `res` (respons) lalu memisahkan pathname dari query melalui URL.
2. `readJson` membaca stream request per potongan dengan `for await`, menghitung ukuran maksimal 64 KB, lalu mengubah teks menjadi objek. JSON rusak, array, atau nilai primitif ditolak sebagai 400.
3. `validatePost` memeriksa title/body, memastikan userId tersedia pada fixture pengguna, dan menolak field asing. Karena ID dibuat server, client tidak boleh mengirim id sendiri.
4. Server mengambil `nextPostId`, menaikkannya, lalu menambahkan objek ke posts. Penghitung tersimpan bersama data sehingga menghapus tulisan tidak menyebabkan ID lama dipakai ulang.
5. `store.persist` menulis salinan JSON ke file sementara lalu melakukan rename ke database kerja. Operasi ini sinkron dan terjadi tanpa await di antara mutasi dan penulisan dalam proses yang sama. Contoh ini tidak mendukung beberapa proses server yang menulis file yang sama; transaksi MySQL dipelajari pada lampiran lengkap.
6. `send(201, post)` mengisi status, Content-Type, dan body JSON. GET berikutnya membaca data yang telah berubah. Pada startup berikutnya, `openStore` membaca file kerja sehingga hasil tetap tersedia setelah restart.
7. Jika validasi gagal, InputError membawa status 400/404/413. Blok catch mengirim pesan yang sesuai. Error internal dicatat pada terminal, sedangkan client menerima pesan umum 500. Endpoint `/status/500` berbeda: respons itu sengaja disimulasikan dan tidak menulis data.
