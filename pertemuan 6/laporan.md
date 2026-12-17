# LAPORAN PRAKTIKUM PERTEMUAN 6
## Pengujian Kapasitas Pendaftaran dan Transaksi Database

### 1. Tujuan Praktikum

Praktikum ini bertujuan untuk memahami dan menguji proses pendaftaran peserta pada jadwal kegiatan menggunakan backend Node.js, Express, Prisma, dan database MySQL. Pengujian dilakukan untuk memastikan kapasitas jadwal tidak terlampaui, mencegah pendaftaran ganda, serta menjaga konsistensi data ketika beberapa permintaan pendaftaran dilakukan secara bersamaan.

### 2. Lingkungan Praktikum

Perangkat dan teknologi yang digunakan dalam praktikum ini meliputi:

- Sistem operasi Windows 11.
- Node.js sebagai runtime JavaScript.
- Express.js sebagai framework backend.
- Prisma ORM sebagai penghubung aplikasi dengan database.
- MySQL 8.4 sebagai sistem manajemen database.
- Docker untuk menjalankan database MySQL.
- PowerShell untuk menjalankan perintah dan pengujian API.
- Visual Studio Code sebagai editor kode program.

### 3. Implementasi Praktikum

#### 3.1 Menjalankan Database MySQL

Database MySQL dijalankan menggunakan Docker dengan port `3307` pada komputer lokal yang diteruskan ke port `3306` pada container. Database digunakan untuk menyimpan data pengguna, jadwal, dan peserta.

#### 3.2 Pengaturan Kapasitas Jadwal

Pengujian dilakukan dengan mengubah jadwal ID `1003` menjadi berjudul **Validasi dan CRUD** dengan kapasitas maksimal satu peserta.

Pengaturan ini dilakukan untuk menguji apakah sistem dapat membatasi jumlah peserta sesuai kapasitas yang telah ditentukan.

#### 3.3 Pengujian Pendaftaran Peserta

Pengujian dilakukan menggunakan dua akun mahasiswa yang berbeda.

Mahasiswa pertama berhasil melakukan pendaftaran karena kapasitas jadwal masih tersedia. Setelah pendaftaran berhasil, jumlah peserta mencapai batas maksimal.

Mahasiswa kedua kemudian mencoba mendaftar pada jadwal yang sama. Sistem menolak permintaan tersebut dan memberikan respons HTTP `409 Conflict` dengan pesan bahwa kelas telah penuh.

#### 3.4 Pengujian Validasi Kapasitas

Pengujian validasi dilakukan dengan mencoba mengubah kapasitas jadwal menjadi nol. Sistem menolak perubahan tersebut dengan respons HTTP `400 Bad Request` karena kapasitas tidak memenuhi ketentuan minimal.

Selanjutnya, kapasitas jadwal diuji dengan nilai yang sama dengan jumlah peserta yang telah terdaftar. Sistem menerima perubahan tersebut karena kapasitas tidak lebih kecil daripada jumlah peserta.

#### 3.5 Implementasi Transaksi Database

Proses pendaftaran peserta menggunakan transaksi database dengan tingkat isolasi `Serializable`. Mekanisme ini diterapkan untuk menjaga konsistensi data ketika terdapat dua permintaan pendaftaran yang berlangsung secara bersamaan.

Sistem juga menerapkan mekanisme percobaan ulang terbatas untuk konflik transaksi dengan kode `P2034`. Pengaturan waktu tunggu dan batas waktu transaksi digunakan untuk membantu proses transaksi berjalan dengan baik.

### 4. Hasil Pengujian

Berdasarkan pengujian yang telah dilakukan, diperoleh hasil sebagai berikut:

1. Database MySQL berhasil dijalankan melalui Docker.
2. Pengubahan kapasitas jadwal menjadi satu peserta berhasil dilakukan.
3. Mahasiswa pertama berhasil melakukan pendaftaran.
4. Mahasiswa kedua ditolak karena kapasitas jadwal telah penuh dengan respons HTTP `409`.
5. Pengubahan kapasitas menjadi nol ditolak dengan respons HTTP `400`.
6. Pengubahan kapasitas yang sama dengan jumlah peserta berhasil dilakukan.
7. Pengujian otomatis berhasil menjalankan lima skenario pengujian tanpa kegagalan.

Pengujian otomatis dijalankan menggunakan perintah berikut:

```powershell
$env:RUN_DB_TESTS = '1'
npm test
```

Hasil pengujian menunjukkan:

- Total pengujian: 5
- Pengujian berhasil: 5
- Pengujian gagal: 0
- Pengujian dilewati: 0

Pengujian integrasi MySQL juga berhasil membuktikan bahwa ketika dua mahasiswa memperebutkan satu kursi yang tersisa, hanya satu pendaftaran yang berhasil disimpan. Permintaan lainnya ditolak karena kelas telah penuh. Pemeriksaan data dan relasi cascade juga berhasil dilakukan.

### 5. Dokumentasi Praktikum

Bukti pelaksanaan praktikum disimpan pada folder `screenshot` di dalam folder `pertemuan 6`.

Dokumentasi yang disertakan meliputi:

1. `1 - mysql aktif.png`
2. `2 - kapasitas jadwal 1.png`
3. `3 - mahasiswa pertama berhasil daftar.png`
4. `4 - mahasiswa kedua ditolak kelas penuh.png`
5. `5 - validasi kapasitas nol.png`
6. `6 - kapasitas sama dengan jumlah peserta.png`
7. `7 - seluruh pengujian berhasil.png`

### 6. Kesimpulan

Berdasarkan praktikum yang telah dilaksanakan, dapat disimpulkan bahwa sistem pendaftaran peserta berhasil menerapkan pembatasan kapasitas dan validasi data dengan baik. Sistem mampu menerima pendaftaran ketika kapasitas masih tersedia serta menolak pendaftaran ketika jumlah peserta telah mencapai batas maksimal.

Penerapan transaksi database dengan tingkat isolasi `Serializable` juga berhasil menjaga konsistensi data ketika dua permintaan pendaftaran dilakukan secara bersamaan. Hal ini dibuktikan melalui pengujian integrasi MySQL yang menghasilkan satu pendaftaran berhasil dan satu pendaftaran ditolak.

Secara keseluruhan, lima pengujian otomatis berhasil dijalankan dengan hasil lima pengujian lulus, nol gagal, dan nol dilewati. Dengan demikian, implementasi dan pengujian pada praktikum Pertemuan 6 telah berjalan dengan baik.