const userModel = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

// Register user baru
const register = (req, res) => {
  const { fullname, username, password, role } = req.body;

  // Validasi input
  if (!fullname || !username || !password || !role) {
    return res.status(400).json({
      success: false,
      message: "fullname, username, password, dan role wajib diisi",
    });
  }

  // Hash password
  bcrypt.genSalt(10, (err, salt) => {
    if (err) {
      console.error("Error generating salt:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memproses registrasi",
      });
    }

    bcrypt.hash(password, salt, (err, hashedPassword) => {
      if (err) {
        console.error("Error hashing password:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal memproses registrasi",
        });
      }

      // Simpan user ke database
      const userData = { fullname, username, password: hashedPassword, role };

      userModel.createUser(userData, (err, result) => {
        if (err) {
          console.error("Error creating user:", err);

          // Cek jika username sudah ada
          if (err.code === "23505") {
            return res.status(409).json({
              success: false,
              message: "Username sudah digunakan",
            });
          }

          return res.status(500).json({
            success: false,
            message: "Gagal melakukan registrasi",
          });
        }

        res.status(201).json({
          success: true,
          message: "User berhasil diregistrasi",
          data: result.rows[0],
        });
      });
    });
  });
};

// Login user
const login = (req, res) => {
  const { username, password } = req.body;

  // Validasi input
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Username dan password wajib diisi",
    });
  }

  // Cari user berdasarkan username
  userModel.findUserByUsername(username, (err, result) => {
    if (err) {
      console.error("Error finding user:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal melakukan login",
      });
    }

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }

    const user = result.rows[0];

    // Bandingkan password yang diinput dengan hash di database
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error("Error comparing password:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal melakukan login",
        });
      }

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Username atau password salah",
        });
      }

      // Buat token JWT
      const payload = {
        id: user.id_user,
        username: user.username,
        role: user.role,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

      res.status(200).json({
        success: true,
        message: "Login berhasil",
        data: {
          token: token,
          user: {
            id: user.id_user,
            fullname: user.fullname,
            username: user.username,
            role: user.role,
          },
        },
      });
    });
  });
};

module.exports = {
  register,
  login,
};
