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