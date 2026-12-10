# TUGAS MANDIRI 5 – HASHING PASSWORD DENGAN BCRYPT

## 1. Tujuan Praktikum

Praktikum ini bertujuan memahami proses hashing password menggunakan algoritma bcrypt serta mengetahui pentingnya penggunaan salt dalam menjaga keamanan password pengguna.

## 2. Percobaan Hashing Password

Pada percobaan ini, perintah hashing bcrypt dijalankan sebanyak dua kali menggunakan password yang sama, yaitu `sama`, dengan cost factor 10.

Perintah yang digunakan:

```bash
node -e "console.log(require('bcryptjs').hashSync('sama', 10))"
```

Hasil percobaan pertama dan kedua menghasilkan nilai hash yang berbeda meskipun menggunakan password yang sama.

Hal tersebut terjadi karena bcrypt menggunakan salt yang dihasilkan secara acak pada setiap proses hashing. Dengan demikian, password yang sama tidak selalu menghasilkan nilai hash yang identik.

### Hasil Percobaan Pertama

![Hasil Hash Pertama](hash-pertama.png)

### Hasil Percobaan Kedua

![Hasil Hash Kedua](hash-kedua.png)

## 3. Analisis Hasil

**a. Mengapa hasil hash berbeda?**

Hasil hash berbeda karena bcrypt menggunakan salt acak. Salt merupakan nilai tambahan yang digunakan dalam proses hashing untuk meningkatkan keamanan password.

**b. Apa fungsi cost factor 10?**

Cost factor 10 menentukan tingkat komputasi yang digunakan dalam proses hashing bcrypt. Semakin tinggi nilainya, semakin besar waktu dan sumber daya yang dibutuhkan untuk menghasilkan hash.

**c. Apa perbedaan hashing dan enkripsi?**

Hashing merupakan proses satu arah yang mengubah data menjadi nilai hash dan tidak dirancang untuk dikembalikan ke bentuk aslinya. Sementara itu, enkripsi merupakan proses pengamanan data yang dapat dikembalikan melalui proses dekripsi menggunakan kunci yang sesuai.

**d. Mengapa password harus disimpan dalam bentuk hash?**

Password perlu disimpan dalam bentuk hash agar password asli tidak langsung diketahui apabila database mengalami kebocoran. Hal ini membantu mengurangi risiko penyalahgunaan akun pengguna.

**e. Bagaimana cara memverifikasi password?**

Verifikasi password dapat dilakukan menggunakan fungsi `bcrypt.compare()`. Fungsi tersebut membandingkan password yang dimasukkan pengguna dengan hash password yang tersimpan tanpa perlu mengembalikan hash menjadi password asli.

## 4. Penerapan pada API

Pada API praktikum, bcrypt digunakan untuk memverifikasi password ketika pengguna melakukan login.

Contoh penerapan:

```javascript
const passwordValid = await bcrypt.compare(
  password,
  user.passwordHash
);
```

Selain itu, JWT menggunakan `process.env.JWT_SECRET` sebagai kunci untuk menandatangani dan memverifikasi token. Penggunaan variabel lingkungan membantu menjaga agar secret tidak ditulis langsung di dalam kode program.

## 5. Kesimpulan

Berdasarkan percobaan yang telah dilakukan, bcrypt dapat digunakan untuk melindungi password melalui proses hashing. Penggunaan salt acak menyebabkan password yang sama menghasilkan nilai hash berbeda. Cost factor berfungsi mengatur tingkat komputasi hashing, sedangkan fungsi `bcrypt.compare()` digunakan untuk memverifikasi password. Penerapan hashing dan pengelolaan secret JWT merupakan bagian penting dalam membangun sistem autentikasi yang lebih aman.