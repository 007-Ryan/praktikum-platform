# TUGAS MANDIRI 4
## Menganalisis Struktur dan Validitas JWT

### 1. Analisis Payload JWT

Berdasarkan hasil pengamatan token JWT melalui situs jwt.io, terdapat beberapa klaim yang digunakan untuk menyimpan informasi pengguna dan masa berlaku token.

- `sub`: Menunjukkan identitas pengguna yang menjadi subjek token.
- `nim`: Menunjukkan Nomor Induk Mahasiswa pengguna.
- `role`: Menunjukkan peran pengguna dalam sistem, yaitu MAHASISWA.
- `iat`: Menunjukkan waktu ketika token diterbitkan oleh server.
- `exp`: Menunjukkan waktu ketika token sudah tidak berlaku atau kedaluwarsa.

Klaim `iat` dan `exp` menggunakan format Unix Timestamp. `iat` digunakan untuk mengetahui kapan token dibuat, sedangkan `exp` digunakan untuk menentukan batas waktu penggunaan token.

### 2. Pengujian Validitas Token

Pengujian dilakukan menggunakan endpoint `GET /auth/me` dengan dua kondisi token yang berbeda.

| Token yang diuji | Endpoint | Hasil yang diharapkan | Hasil pengujian |
|---|---|---|---|
| Token asli | GET /auth/me | 200 | (Isi sesuai hasil) |
| Token dengan payload yang diubah | GET /auth/me | 401 | (Isi sesuai hasil) |

### 3. Analisis Hasil Pengujian

Pada pengujian pertama, token asli berhasil digunakan untuk mengakses endpoint `GET /auth/me`. Server memberikan respons HTTP 200 yang menunjukkan bahwa token memiliki tanda tangan valid dan masih berlaku.

Pada pengujian kedua, satu bagian pada payload token diubah tanpa memperbarui tanda tangannya. Server memberikan respons HTTP 401 karena proses verifikasi tanda tangan gagal. Hal ini menunjukkan bahwa JWT memiliki mekanisme tanda tangan digital untuk menjaga keaslian dan integritas informasi yang terdapat di dalam token.

### 4. Kesimpulan

Berdasarkan percobaan yang telah dilakukan, JWT digunakan untuk membawa informasi identitas dan hak akses pengguna dalam bentuk token. Klaim `sub`, `nim`, `role`, `iat`, dan `exp` memiliki fungsi masing-masing dalam proses autentikasi. Perubahan terhadap payload tanpa memperbarui signature menyebabkan token tidak dapat diverifikasi oleh server sehingga permintaan ditolak.