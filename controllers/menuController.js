const menuModel = require("../models/menuModel");

// Buat menu baru
const createMenu = (req, res) => {
  // Guard: pastikan body ada dan terparse
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message:
        "Body request kosong atau Content-Type tidak valid. Pastikan mengirim JSON dengan header 'Content-Type: application/json'.",
      data: null,
    });
  }

  const { id_kategori, nama_menu, harga, stok } = req.body || {};

  // Validasi input
  if (
    id_kategori === undefined ||
    nama_menu === undefined ||
    harga === undefined
  ) {
    return res.status(400).json({
      success: false,
      message: "id_kategori, nama_menu, dan harga wajib diisi",
    });
  }

  // Validasi harga harus positif
  if (isNaN(parseFloat(harga)) || parseFloat(harga) <= 0) {
    return res.status(400).json({
      success: false,
      message: "Harga harus lebih besar dari 0",
    });
  }

  // Validasi stok (opsional) bila dikirim
  if (stok !== undefined) {
    const stokNum = parseInt(stok, 10);
    if (isNaN(stokNum) || stokNum < 0) {
      return res.status(400).json({
        success: false,
        message: "Stok harus berupa angka >= 0",
      });
    }
  }

  const menuData = { id_kategori, nama_menu, harga: parseFloat(harga), stok };

  menuModel.createMenu(menuData, (err, result) => {
    if (err) {
      console.error("Error creating menu:", err);

      // Cek jika error foreign key constraint
      if (err.code === "23503") {
        return res.status(400).json({
          success: false,
          message: "ID Kategori tidak valid",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Gagal membuat menu",
      });
    }

    res.status(201).json({
      success: true,
      message: "Menu berhasil dibuat",
      data: result.rows[0],
    });
  });
};

// Ambil semua menu
const getAllMenu = (req, res) => {
  menuModel.getAllMenu((err, result) => {
    if (err) {
      console.error("Error getting all menu:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data menu",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data menu berhasil diambil",
      data: result.rows,
    });
  });
};

// Ambil menu berdasarkan ID
const getMenuById = (req, res) => {
  const { id } = req.params;

  menuModel.getMenuById(id, (err, result) => {
    if (err) {
      console.error("Error getting menu by id:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data menu",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data menu berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Ambil menu berdasarkan kategori
const getMenuByKategori = (req, res) => {
  const { id_kategori } = req.params;

  menuModel.getMenuByKategori(id_kategori, (err, result) => {
    if (err) {
      console.error("Error getting menu by kategori:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data menu",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data menu berhasil diambil",
      data: result.rows,
    });
  });
};

// Update menu
const updateMenu = (req, res) => {
  const { id } = req.params;
  const { id_kategori, nama_menu, harga, stok } = req.body || {};

  // Validasi input
  if (
    id_kategori === undefined ||
    nama_menu === undefined ||
    harga === undefined
  ) {
    return res.status(400).json({
      success: false,
      message: "id_kategori, nama_menu, dan harga wajib diisi",
    });
  }

  // Validasi harga harus positif
  if (isNaN(parseFloat(harga)) || parseFloat(harga) <= 0) {
    return res.status(400).json({
      success: false,
      message: "Harga harus lebih besar dari 0",
    });
  }

  // Validasi stok (opsional) bila dikirim
  if (stok !== undefined) {
    const stokNum = parseInt(stok, 10);
    if (isNaN(stokNum) || stokNum < 0) {
      return res.status(400).json({
        success: false,
        message: "Stok harus berupa angka >= 0",
      });
    }
  }

  // Cek apakah menu ada
  menuModel.checkMenuExists(id, (err, result) => {
    if (err) {
      console.error("Error checking menu exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa menu",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    // Update menu
    const menuData = { id_kategori, nama_menu, harga: parseFloat(harga), stok };

    menuModel.updateMenu(id, menuData, (err, result) => {
      if (err) {
        console.error("Error updating menu:", err);

        // Cek jika error foreign key constraint
        if (err.code === "23503") {
          return res.status(400).json({
            success: false,
            message: "ID Kategori tidak valid",
          });
        }

        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate menu",
        });
      }

      res.status(200).json({
        success: true,
        message: "Menu berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

// Hapus menu
const deleteMenu = (req, res) => {
  const { id } = req.params;

  // Cek apakah menu ada
  menuModel.checkMenuExists(id, (err, result) => {
    if (err) {
      console.error("Error checking menu exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa menu",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    // Hapus menu
    menuModel.deleteMenu(id, (err, result) => {
      if (err) {
        console.error("Error deleting menu:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal menghapus menu",
        });
      }

      res.status(200).json({
        success: true,
        message: "Menu berhasil dihapus",
        data: result.rows[0],
      });
    });
  });
};

// Update stok menu
const updateStokMenu = (req, res) => {
  const { id } = req.params;
  const { stok } = req.body || {};

  // Validasi input
  if (stok === undefined) {
    return res.status(400).json({
      success: false,
      message: "Stok wajib diisi",
    });
  }

  const stokNum = parseInt(stok, 10);
  if (isNaN(stokNum) || stokNum < 0) {
    return res.status(400).json({
      success: false,
      message: "Stok harus berupa angka >= 0",
    });
  }

  // Cek apakah menu ada
  menuModel.checkMenuExists(id, (err, result) => {
    if (err) {
      console.error("Error checking menu exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa menu",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    // Update stok
    menuModel.updateStokMenu(id, stokNum, (err, result) => {
      if (err) {
        console.error("Error updating stok menu:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate stok menu",
        });
      }

      res.status(200).json({
        success: true,
        message: "Stok menu berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

module.exports = {
  createMenu,
  getAllMenu,
  getMenuById,
  getMenuByKategori,
  updateMenu,
  deleteMenu,
  updateStokMenu,
};
