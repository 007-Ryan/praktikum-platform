# LAPORAN PRAKTIKUM PERTEMUAN 5
## Validasi Input, Penanganan Kesalahan, dan Penghapusan Data

### 1. Tujuan Praktikum

Praktikum ini bertujuan untuk memahami proses validasi input pada API, penanganan kesalahan ketika menerima permintaan yang tidak sesuai, serta dampak penghapusan data terhadap tabel lain yang memiliki relasi dengan data tersebut. Pengujian dilakukan untuk memastikan bahwa API dapat menolak input tidak valid, memberikan status HTTP yang sesuai, dan menjaga konsistensi data dalam database.

### 2. Lokasi File yang Digunakan

Beberapa file yang diperiksa dan digunakan dalam praktikum ini adalah:

1. `pertemuan 4/lampiran-kode-lengkap/backend/src/app.js` — berisi konfigurasi route API, validasi input, serta operasi CRUD jadwal.
2. `pertemuan 4/lampiran-kode-lengkap/backend/src/errors.js` — berisi fungsi penanganan kesalahan.
3. `pertemuan 4/lampiran-kode-lengkap/backend/prisma/schema.prisma` — berisi struktur tabel dan relasi antara Jadwal dan Peserta.
4. `pertemuan 4/lampiran-kode-lengkap/backend/src/jadwal-service.js` — berisi proses pendaftaran peserta dan perubahan jadwal.

### 3. Validasi Input

Validasi input diterapkan pada file `src/app.js` menggunakan library Zod. Validasi ini memastikan bahwa data jadwal yang dikirimkan oleh pengguna sesuai dengan ketentuan sebelum diproses dan disimpan ke database.

Potongan kode validasi:

```javascript
const jadwalSchema = z.object({
  judul: z.string().trim().min(3).max(120),
  kapasitas: z.number().int().min(1).max(500)
}).strict();
```

Berdasarkan kode tersebut, kapasitas harus berupa angka bulat dengan nilai minimal 1 dan maksimal 500. Sementara itu, judul harus berupa teks dengan panjang antara 3 sampai 120 karakter.

Pengujian dilakukan menggunakan beberapa nilai kapasitas yang tidak sesuai dengan aturan validasi. Hasilnya, seluruh input tersebut ditolak oleh API dengan status HTTP 400 Bad Request.

### 4. Pengujian API

Pengujian dilakukan untuk mengetahui respons API ketika menerima input tidak valid, JSON yang rusak, endpoint yang tidak tersedia, dan method HTTP yang tidak terdaftar.

| No. | Skenario Pengujian | Input atau Permintaan | Hasil Aktual |
|---|---|---|---|
| 1 | Kapasitas nol | `kapasitas: 0` | HTTP 400 |
| 2 | Kapasitas melebihi batas | `kapasitas: 501` | HTTP 400 |
| 3 | Kapasitas pecahan | `kapasitas: 1.5` | HTTP 400 |
| 4 | Kapasitas berbentuk string | `kapasitas: "100"` | HTTP 400 |
| 5 | JSON tidak valid | Format JSON rusak | HTTP 400 |
| 6 | Endpoint tidak tersedia | `GET /api/v1/endpoint-tidak-ada` | HTTP 404 |
| 7 | Method tidak terdaftar | `PATCH /api/v1/jadwal` | HTTP 404 |
| 8 | Menghapus jadwal pengujian | `DELETE /api/v1/jadwal/1007` | HTTP 204 |

Hasil pengujian menunjukkan bahwa API mampu menolak data yang tidak memenuhi ketentuan. Status HTTP 400 menunjukkan bahwa permintaan tidak dapat diproses karena format atau isi input tidak sesuai. Sementara itu, status HTTP 404 menunjukkan bahwa endpoint atau method yang diminta tidak tersedia.

### 5. Penanganan Kesalahan

Penanganan kesalahan terdapat pada file `src/errors.js`. Fungsi `errorHandler` digunakan untuk mengelola kesalahan yang terjadi selama proses permintaan API.

Beberapa jenis kesalahan yang ditangani adalah:

- `ZodError`: menghasilkan status HTTP 400 ketika input tidak memenuhi validasi.
- `P2002`: menghasilkan status HTTP 409 ketika terjadi duplikasi data.
- `P2025`: menghasilkan status HTTP 404 ketika data yang dicari tidak ditemukan.
- `P2034`: menghasilkan status HTTP 409 ketika terjadi konflik transaksi.

Ketika terjadi kesalahan, fungsi `asyncRoute` meneruskan kesalahan tersebut ke `errorHandler`. Dengan demikian, API dapat memberikan respons yang sesuai tanpa menganggap proses yang gagal sebagai proses yang berhasil.

### 6. Pemeriksaan Penghapusan Data dan Relasi

Pengujian penghapusan dilakukan menggunakan jadwal khusus dengan ID 1007 dan judul "Jadwal Uji DELETE Pertemuan 5". Sebelum penghapusan, jadwal tersebut memiliki satu data peserta yang terdaftar.

Penghapusan dilakukan melalui endpoint:

```http
DELETE /api/v1/jadwal/1007
```

Permintaan tersebut menghasilkan status HTTP 204 No Content. Setelah itu, database diperiksa kembali menggunakan file `cek-data.js` dan `cek-peserta.js`.

Hasil pemeriksaan menunjukkan bahwa jadwal dengan ID 1007 sudah tidak ditemukan. Data peserta yang sebelumnya terhubung dengan jadwal tersebut juga tidak ditemukan karena hasil pemeriksaan peserta menampilkan array kosong (`[]`).

Hal ini terjadi karena relasi antara tabel Jadwal dan Peserta menggunakan aturan `onDelete: Cascade`. Aturan tersebut menyebabkan data peserta yang berhubungan dengan jadwal ikut dihapus ketika data jadwal induknya dihapus.

### 7. Analisis Proses Perubahan Data

Sumber input berasal dari permintaan HTTP yang dikirimkan oleh klien dalam format JSON. Express memproses isi permintaan menggunakan middleware `express.json()`, kemudian data diperiksa melalui skema validasi yang terdapat pada file `src/app.js`.

Pada proses penambahan jadwal, fungsi `db.jadwal.create()` digunakan untuk menyimpan data ke database. Penyimpanan dilakukan setelah input berhasil melewati validasi. Jika proses penyimpanan berhasil, API memberikan respons HTTP 201 Created.

Pada proses penghapusan jadwal, fungsi `db.jadwal.delete()` menjalankan perintah penghapusan berdasarkan ID jadwal. Setelah operasi database berhasil, API memberikan respons HTTP 204 No Content.

Jika terjadi kesalahan sebelum penyimpanan, misalnya input tidak memenuhi aturan validasi, proses penyimpanan tidak dijalankan dan API memberikan respons kesalahan. Apabila terjadi kesalahan ketika operasi database berlangsung, kesalahan diteruskan ke fungsi `errorHandler` agar respons yang diberikan sesuai dengan jenis masalah yang terjadi.

### 8. Dampak Penghapusan Data terhadap Proyek

Penggunaan aturan `onDelete: Cascade` perlu diperhatikan ketika diterapkan pada proyek kelompok. Penghapusan sebuah jadwal dapat menyebabkan seluruh data peserta yang berhubungan dengan jadwal tersebut ikut terhapus.

Oleh karena itu, sebelum melakukan penghapusan data pada proyek sebenarnya, perlu dilakukan pemeriksaan terhadap relasi dan data yang terhubung. Jika riwayat pendaftaran masih diperlukan, penghapusan permanen perlu dipertimbangkan kembali. Salah satu alternatifnya adalah menerapkan mekanisme soft delete agar data tetap tersimpan tetapi tidak ditampilkan sebagai data aktif.

### 9. Kesimpulan

Berdasarkan praktikum yang telah dilakukan, validasi input dan penanganan kesalahan merupakan bagian penting dalam pengembangan API. Validasi menggunakan Zod berhasil menolak input kapasitas yang tidak sesuai dengan ketentuan. API juga memberikan respons yang sesuai ketika menerima JSON tidak valid, endpoint yang tidak tersedia, maupun method HTTP yang tidak terdaftar.

Pengujian penghapusan membuktikan bahwa aturan `onDelete: Cascade` menyebabkan data peserta yang memiliki relasi dengan jadwal ikut terhapus. Dengan demikian, pengembang perlu memahami hubungan antartabel sebelum melakukan operasi penghapusan agar tidak kehilangan data penting.

### 10. Dokumentasi Screenshot

Seluruh bukti pengujian disimpan pada folder `pertemuan 5/screenshot` dengan rincian:

1. `1 - kapasitas nol.png`
2. `2 - kapasitas 501.png`
3. `3 - kapasitas pecahan.png`
4. `4 - kapasitas string.png`
5. `5 - json rusak 400.png`
6. `6 - endpoint tidak ditemukan.png`
7. `7 - method patch tidak terdaftar.png`
8. `8 - data sebelum delete.png`
9. `9 - delete jadwal berhasil.png`
10. `10 - data setelah delete.png`

## 11. Hasil Demonstrasi Integrasi CRUD

Pengujian integrasi dilakukan menggunakan script `demo.mjs` yang berada pada folder `pertemuan 4/lampiran-kode-lengkap/scripts/`. Script dijalankan dari direktori utama repository menggunakan perintah:

```powershell
node "pertemuan 4\lampiran-kode-lengkap\scripts\demo.mjs"
```

Pengujian dilakukan untuk memastikan fitur autentikasi, validasi input, hak akses pengguna, pengelolaan jadwal, dan pendaftaran peserta berjalan sesuai dengan ketentuan. Hasil pengujian menunjukkan bahwa seluruh 16 pengujian berhasil dengan status HTTP aktual sesuai status yang diharapkan.

### Tabel Hasil Pengujian

| No. | Kasus Pengujian | Hasil yang Diharapkan | Hasil Aktual |
|---|---|---|---|
| 1 | Memeriksa kesehatan API | 200 | 200 (Berhasil) |
| 2 | Mengakses profil tanpa token | 401 | 401 (Berhasil) |
| 3 | Login menggunakan password salah | 401 | 401 (Berhasil) |
| 4 | Login sebagai admin | 200 | 200 (Berhasil) |
| 5 | Login sebagai mahasiswa | 200 | 200 (Berhasil) |
| 6 | Mengakses profil menggunakan token mahasiswa | 200 | 200 (Berhasil) |
| 7 | Mahasiswa mencoba menambahkan jadwal | 403 | 403 (Berhasil) |
| 8 | Admin menambahkan jadwal dengan kapasitas 0 | 400 | 400 (Berhasil) |
| 9 | Admin menambahkan jadwal baru | 201 | 201 (Berhasil) |
| 10 | Membaca data jadwal | 200 | 200 (Berhasil) |
| 11 | Mengubah data jadwal | 200 | 200 (Berhasil) |
| 12 | Mahasiswa melakukan pendaftaran | 201 | 201 (Berhasil) |
| 13 | Mahasiswa melakukan pendaftaran ulang | 409 | 409 (Berhasil) |
| 14 | Melihat daftar pendaftaran mahasiswa | 200 | 200 (Berhasil) |
| 15 | Membatalkan pendaftaran | 204 | 204 (Berhasil) |
| 16 | Menghapus jadwal dan membaca kembali data | 204 dan 404 | 204 dan 404 (Berhasil) |

### Analisis Hasil Pengujian

Berdasarkan hasil pengujian, sistem berhasil menerapkan operasi CRUD dan mekanisme validasi serta penanganan kesalahan. Pengguna admin dapat melakukan pengelolaan jadwal, sedangkan mahasiswa hanya dapat menggunakan fitur yang sesuai dengan hak aksesnya.

Pengujian juga membuktikan bahwa sistem mampu menolak permintaan yang tidak valid. Contohnya, mahasiswa yang mencoba menambahkan jadwal memperoleh respons 403, sedangkan data jadwal dengan kapasitas nol memperoleh respons 400. Pendaftaran ganda menghasilkan respons 409 sehingga data pendaftaran tidak tercatat dua kali.

Pada tahap akhir, jadwal sementara dengan ID 1008 berhasil dihapus dengan respons 204. Ketika jadwal tersebut diperiksa kembali, sistem memberikan respons 404 karena data sudah tidak ditemukan. Script juga memastikan jadwal sementara dibersihkan melalui blok `finally`.

**Bukti pengujian:** Screenshot 11 - demo CRUD lengkap.png.

## 12. Analisis Kode Program

### 1. Dari mana sumber input berasal dan pada file mana input diperiksa?

Sumber input berasal dari permintaan HTTP yang dikirim oleh pengguna melalui aplikasi atau API client. Data dikirim dalam bentuk JSON pada bagian request body, sedangkan identitas data dapat dikirim melalui parameter URL.

Pemeriksaan input dilakukan pada file `backend/src/app.js` menggunakan library Zod. Salah satu contohnya adalah `jadwalSchema` yang memeriksa data judul dan kapasitas jadwal.

Validasi tersebut memastikan judul memiliki panjang minimal 3 karakter dan maksimal 120 karakter. Sementara itu, kapasitas harus berupa bilangan bulat dengan nilai minimal 1 dan maksimal 500. Dengan demikian, data yang tidak memenuhi ketentuan akan ditolak sebelum disimpan ke database.

### 2. Fungsi apa yang mengubah data atau state dan kapan respons ditampilkan?

Fungsi yang mengubah data jadwal adalah fungsi pada endpoint CRUD di file `backend/src/app.js`. Contohnya, operasi penambahan jadwal menggunakan `db.jadwal.create()`, perubahan menggunakan `ubahJadwal()`, dan penghapusan menggunakan `db.jadwal.delete()`.

Perubahan data dilakukan setelah permintaan melewati pemeriksaan autentikasi, hak akses, dan validasi input. Setelah proses database berhasil, server mengirimkan respons HTTP kepada pengguna. Sebagai contoh, penambahan jadwal memberikan status 201, perubahan memberikan status 200, dan penghapusan memberikan status 204.

### 3. Apa yang terjadi jika request gagal sebelum dan sesudah proses penyimpanan?

Jika permintaan gagal sebelum proses penyimpanan, misalnya karena input tidak valid atau pengguna tidak memiliki hak akses, sistem akan menghentikan proses dan mengirimkan respons kesalahan tanpa mengubah data di database.

Jika terjadi kesalahan ketika proses database berlangsung, kesalahan diteruskan melalui mekanisme `asyncRoute()` pada file `backend/src/errors.js`, kemudian ditangani oleh `errorHandler`. Penanganan tersebut mengubah kesalahan menjadi respons HTTP yang sesuai, seperti 400 untuk validasi gagal, 404 untuk data yang tidak ditemukan, dan 409 untuk konflik data.

Sebagai contoh, ketika admin mengirim jadwal dengan kapasitas 0, sistem memberikan respons 400 karena tidak memenuhi aturan validasi. Sementara itu, ketika jadwal berhasil dihapus, sistem memberikan respons 204. Jika jadwal yang sama dibaca kembali, sistem memberikan respons 404 karena data sudah tidak tersedia.

## 13. Kesimpulan

Berdasarkan seluruh rangkaian praktikum Pertemuan 5, dapat disimpulkan bahwa fitur CRUD, validasi input, autentikasi, otorisasi, dan penanganan kesalahan telah berjalan sesuai dengan hasil yang diharapkan.

Pengujian menggunakan script `demo.mjs` menghasilkan 16 pengujian berhasil tanpa adanya perbedaan antara status HTTP aktual dan status yang diharapkan. Pengujian tersebut membuktikan bahwa sistem dapat mengelola jadwal dan pendaftaran peserta, menolak permintaan yang tidak valid, serta memberikan respons kesalahan secara konsisten.

Dengan demikian, tujuan praktikum untuk memahami proses pengelolaan data, validasi masukan, dan penanganan kesalahan pada aplikasi backend telah tercapai.