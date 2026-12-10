
require("dotenv").config();

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

// Data akun praktikum
const users = [
  {
    id: 2,
    nim: "2026002",
    name: "Citra",
    role: "MAHASISWA",
    passwordHash: bcrypt.hashSync("praktikum123", 10),
  },
];

// Middleware autentikasi
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Token tidak ditemukan",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token tidak valid atau kedaluwarsa",
    });
  }
}

// Endpoint utama
app.get("/", (req, res) => {
  res.json({ message: "API Pertemuan 3 berjalan" });
});

// Login
app.post("/auth/login", async (req, res) => {
  const { nim, password } = req.body;

  const user = users.find((u) => u.nim === nim);

  if (!user) {
    return res.status(401).json({
      message: "NIM atau password salah",
    });
  }

  const passwordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordValid) {
    return res.status(401).json({
      message: "NIM atau password salah",
    });
  }

  const token = jwt.sign(
    {
      nim: user.nim,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: "1h",
    }
  );

  res.json({
    message: "Login berhasil",
    token,
  });
});

// Melihat identitas pengguna
app.get("/auth/me", requireAuth, (req, res) => {
  res.json({
    message: "Identitas berhasil diverifikasi",
    user: req.user,
  });
});

// Menjalankan server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
