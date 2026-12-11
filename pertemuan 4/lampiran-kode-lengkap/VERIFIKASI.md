# Catatan Verifikasi Implementasi

Pemeriksaan lokal pada 18 November 2026. Runtime tersedia: Node.js 26.13.0. Panduan dan workflow CI menggunakan Node.js 24 LTS; hasil CI pada versi tersebut belum tersedia karena workflow belum dijalankan dari sesi ini.

| Pemeriksaan | Hasil aktual | Batas bukti |
|---|---|---|
| Prisma generate 6.19.3 | Berhasil | Membuat client, bukan bukti koneksi MySQL |
| SQL migrasi awal dari schema | Berhasil dibuat | Belum diterapkan ke MySQL lokal |
| Test backend HTTP, service, dan seed | 4 lulus, 0 gagal | HTTP memakai database pengganti |
| Test transaksi MySQL | 1 skipped | Docker daemon tidak aktif; MySQL lokal tidak tersedia |
| Svelte check | 0 error, 0 warning | Memeriksa tipe dan template, bukan interaksi browser |
| Build web produksi | Berhasil | Artefak ada di web/dist, belum dihosting |
| Build dokumentasi | Berhasil | Kompilasi halaman dan pemeriksaan tautan aktif |
| Demo HTTP dengan MySQL | Belum dijalankan | Memerlukan API yang terhubung database dan akun seed |
| Flutter analyze/test/build | Belum dijalankan | Flutter SDK tidak tersedia pada mesin ini |
| Workflow CI | Konfigurasi disediakan; hasil run belum diperiksa | Periksa hasil job pada repository GitHub |
| Demo lintas web/mobile | Belum dijalankan | Memerlukan database dan SDK/platform Flutter |

Test backend mencakup login benar/salah, token hilang/palsu/kedaluwarsa, profil tanpa hash, registrasi mahasiswa, penolakan input role ADMIN, guard admin, validasi input, status CRUD, kelas penuh, duplikat peserta, jadwal tidak ada, penurunan kapasitas, serta retry konflik yang dibatasi. Keempatnya adalah kelompok test dengan beberapa assertion; jumlah test bukan jumlah seluruh kasus HTTP.

Test MySQL yang disediakan memeriksa dua request pada satu kursi terakhir, persistensi dari client database kedua, dan cascade saat jadwal dihapus. Hasil test ini baru boleh dinyatakan lulus setelah menjalankan `RUN_DB_TESTS=1 npm test` pada database yang sudah dimigrasi.

## Dependensi

Dependensi langsung telah dipatok dan lockfile disertakan. Express diperbarui ke 4.22.3, Prisma/client ke 6.19.3, Zod ke 4.6.7, Svelte ke 5.57.3, dan Vite ke 6.4.6 selama verifikasi. Sintaks modul mengikuti versi yang dipatok pada package.json.

Audit backend (`npm audit --omit=dev`) masih melaporkan tiga temuan high dalam rantai Prisma/config/deepmerge-ts. Prisma CLI ikut terpasang sebagai peer dari client, sehingga temuan tetap muncul walaupun dependensi development diabaikan. Audit web juga melaporkan temuan dalam rantai tooling build yang memakai picomatch. Temuan ini belum diselesaikan; jangan menyimpulkan bahwa audit seluruh dependency bersih. Jangan menjalankan `npm audit fix --force` tanpa memeriksa perubahan mayor dan menguji kompatibilitas schema, generate, build, serta test. Periksa kembali advisori sebelum rilis publik.

Prisma 6 memberi peringatan bahwa konfigurasi seed dalam package.json akan dihapus pada Prisma 7. Lampiran sengaja memakai Prisma 6; peringatan tersebut tidak menghalangi generate, tetapi upgrade mayor memerlukan penyesuaian konfigurasi.

## Mengulang verifikasi

Ikuti [panduan menjalankan](./README.md), lalu jalankan test database dan demo HTTP dengan backend aktif. Pasang Flutter SDK, hasilkan folder platform, jalankan analyze/test, dan lakukan alur lintas client pada Pertemuan 14. Catat output aktual, versi SDK, serta commit yang diuji. Jangan mengganti status belum dijalankan dengan asumsi lulus.

## Pembaruan API dan data praktikum

API placeholder lokal port 4000 sudah diuji dengan HTTP nyata: welcome, users/posts, relasi userId, create/read/replace/patch/delete, echo query/header/body, simulasi status, CORS preflight, input salah, batas ukuran body, dan persistensi sesudah server dinyalakan ulang. Test memakai direktori sementara sehingga tidak mengubah database JSON mahasiswa.

Seed baru memuat tiga akun, enam jadwal, dan dua pendaftaran pada database baru. Test seed dengan database pengganti membuktikan pemanggilan berulang tidak menggandakan data atau menimpa field hasil latihan, serta tidak menambah peserta pada kelas yang sudah penuh. Eksekusi seed MySQL nyata masih memerlukan database aktif; CI kini disiapkan menjalankan seed dua kali sebelum test integrasi.

Pemeriksa resource mencakup source, diagram SVG, dokumen Office, dan kedua arsip unduhan untuk mendeteksi hostname API kampus. Data JSON kerja lokal tidak dimasukkan ke Git atau arsip; fixture tetap tersedia. Pengujian lokal ini tidak mengirim request ke API kampus.

API P2 diuji ulang dengan `check-p2.sh`: 8/8 lulus. API P3 diuji ulang dengan `check-p3.sh`: 9 pemeriksaan lulus, 0 gagal. Keduanya juga mengembalikan preflight OPTIONS 204 dengan origin browser lokal yang sesuai. Test dijalankan pada listener port sementara dan data array dalam proses pengujian; tidak menghubungi API kampus.
