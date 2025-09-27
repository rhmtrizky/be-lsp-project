const userModel = require("../models/userModel");
const bcrypt = require("bcryptjs");

// Buat user baru
const createUser = (req, res) => {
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
        message: "Gagal memproses pembuatan user",
      });
    }

    bcrypt.hash(password, salt, (err, hashedPassword) => {
      if (err) {
        console.error("Error hashing password:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal memproses pembuatan user",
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
            message: "Gagal membuat user",
          });
        }

        res.status(201).json({
          success: true,
          message: "User berhasil dibuat",
          data: result.rows[0],
        });
      });
    });
  });
};

// Ambil semua users
const getAllPelanggan = (req, res) => {
  userModel.getAllPelanggan((err, result) => {
    if (err) {
      console.error("Error getting all pelanggan:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data pelanggan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data pelanggan berhasil diambil",
      data: result.rows,
    });
  });
};

const getAllUsers = (req, res) => {
  userModel.getAllUsers((err, result) => {
    if (err) {
      console.error("Error getting all users:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data users",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data users berhasil diambil",
      data: result.rows,
    });
  });
};

// Ambil user berdasarkan ID
const getUserById = (req, res) => {
  const { id } = req.params;

  userModel.getUserById(id, (err, result) => {
    if (err) {
      console.error("Error getting user by id:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data user",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data user berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Update user
const updateUser = (req, res) => {
  const { id } = req.params;
  const { fullname, username, role } = req.body;

  // Validasi input
  if (!fullname || !username || !role) {
    return res.status(400).json({
      success: false,
      message: "fullname, username, dan role wajib diisi",
    });
  }

  // Cek apakah user ada
  userModel.checkUserExists(id, (err, result) => {
    if (err) {
      console.error("Error checking user exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa user",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    // Update user
    const userData = { fullname, username, role };

    userModel.updateUser(id, userData, (err, result) => {
      if (err) {
        console.error("Error updating user:", err);

        // Cek jika username sudah digunakan
        if (err.code === "23505") {
          return res.status(409).json({
            success: false,
            message: "Username sudah digunakan",
          });
        }

        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate user",
        });
      }

      res.status(200).json({
        success: true,
        message: "User berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

// Hapus user
const deleteUser = (req, res) => {
  const { id } = req.params;

  // Cek apakah user ada
  userModel.checkUserExists(id, (err, result) => {
    if (err) {
      console.error("Error checking user exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa user",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    // Hapus user
    userModel.deleteUser(id, (err, result) => {
      if (err) {
        console.error("Error deleting user:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal menghapus user",
        });
      }

      res.status(200).json({
        success: true,
        message: `User ${result.rows[0].username} berhasil dihapus`,
        data: result.rows[0],
      });
    });
  });
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllPelanggan,
};

// Buat customer (bukan register publik) - hanya Admin
const createCustomer = (req, res) => {
  const { fullname, no_hp } = req.body || {};

  // Validasi input minimal
  if (!fullname || !no_hp) {
    return res.status(400).json({
      success: false,
      message: "fullname dan no_hp wajib diisi",
      data: null,
    });
  }

  // Normalisasi nomor HP -> hanya digit
  const normalized = String(no_hp).replace(/\D/g, "");
  if (normalized.length < 6) {
    return res.status(400).json({
      success: false,
      message: "no_hp tidak valid",
      data: null,
    });
  }

  // Cek duplikasi berdasarkan no_hp
  userModel.findPelangganByNoHp(normalized, (err, existsRes) => {
    if (err) {
      console.error("Error checking pelanggan by no_hp:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pelanggan",
        data: null,
      });
    }

    if (existsRes.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Pelanggan dengan no_hp tersebut sudah ada",
        data: null,
      });
    }

    // Insert ke tabel pelanggan
    userModel.createPelanggan(
      { fullname, no_hp: normalized },
      (err2, result) => {
        if (err2) {
          console.error("Error creating pelanggan:", err2);
          if (err2.code === "23505") {
            return res.status(409).json({
              success: false,
              message: "Pelanggan sudah ada",
              data: null,
            });
          }
          return res.status(500).json({
            success: false,
            message: "Gagal membuat pelanggan",
            data: null,
          });
        }

        return res.status(201).json({
          success: true,
          message: "Pelanggan berhasil dibuat",
          data: result.rows[0],
        });
      }
    );
  });
};

module.exports.createCustomer = createCustomer;

// Ambil pelanggan berdasarkan ID
const getPelangganById = (req, res) => {
  const { id } = req.params;

  userModel.getPelangganById(id, (err, result) => {
    if (err) {
      console.error("Error getting pelanggan by id:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data pelanggan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data pelanggan berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Update pelanggan
const updatePelanggan = (req, res) => {
  const { id } = req.params;
  const { fullname, no_hp } = req.body;

  // Validasi input
  if (!fullname || !no_hp) {
    return res.status(400).json({
      success: false,
      message: "fullname dan no_hp wajib diisi",
    });
  }

  // Normalisasi nomor HP
  const normalized = String(no_hp).replace(/\D/g, "");
  if (normalized.length < 6) {
    return res.status(400).json({
      success: false,
      message: "no_hp tidak valid",
    });
  }

  // Cek apakah pelanggan ada
  userModel.checkPelangganExists(id, (err, result) => {
    if (err) {
      console.error("Error checking pelanggan exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pelanggan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan",
      });
    }

    // Update pelanggan
    const pelangganData = { fullname, no_hp: normalized };

    userModel.updatePelanggan(id, pelangganData, (err, result) => {
      if (err) {
        console.error("Error updating pelanggan:", err);

        // Cek jika no_hp sudah digunakan
        if (err.code === "23505") {
          return res.status(409).json({
            success: false,
            message: "Nomor HP sudah digunakan",
          });
        }

        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate pelanggan",
        });
      }

      res.status(200).json({
        success: true,
        message: "Pelanggan berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

// Hapus pelanggan
const deletePelanggan = (req, res) => {
  const { id } = req.params;

  // Cek apakah pelanggan ada
  userModel.checkPelangganExists(id, (err, result) => {
    if (err) {
      console.error("Error checking pelanggan exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pelanggan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan",
      });
    }

    // Hapus pelanggan
    userModel.deletePelanggan(id, (err, result) => {
      if (err) {
        console.error("Error deleting pelanggan:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal menghapus pelanggan",
        });
      }

      res.status(200).json({
        success: true,
        message: `Pelanggan ${result.rows[0].fullname} berhasil dihapus`,
        data: result.rows[0],
      });
    });
  });
};

module.exports.getPelangganById = getPelangganById;
module.exports.updatePelanggan = updatePelanggan;
module.exports.deletePelanggan = deletePelanggan;
