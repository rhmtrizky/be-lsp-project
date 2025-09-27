const kategoriModel = require("../models/kategoriModel");

// Ambil semua kategori
const getAllKategori = (req, res) => {
  kategoriModel.getAllKategori((err, result) => {
    if (err) {
      console.error("Error getting all kategori:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data kategori",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data kategori berhasil diambil",
      data: result.rows,
    });
  });
};

// Ambil kategori berdasarkan ID
const getKategoriById = (req, res) => {
  const { id } = req.params;

  kategoriModel.getKategoriById(id, (err, result) => {
    if (err) {
      console.error("Error getting kategori by id:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data kategori",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data kategori berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Buat kategori baru
const createKategori = (req, res) => {
  const { nama_kategori } = req.body;

  // Validasi input
  if (!nama_kategori) {
    return res.status(400).json({
      success: false,
      message: "nama_kategori wajib diisi",
    });
  }

  const kategoriData = { nama_kategori };

  kategoriModel.createKategori(kategoriData, (err, result) => {
    if (err) {
      console.error("Error creating kategori:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal membuat kategori",
      });
    }

    res.status(201).json({
      success: true,
      message: "Kategori berhasil dibuat",
      data: result.rows[0],
    });
  });
};

// Update kategori
const updateKategori = (req, res) => {
  const { id } = req.params;
  const { nama_kategori } = req.body;

  // Validasi input
  if (!nama_kategori) {
    return res.status(400).json({
      success: false,
      message: "nama_kategori wajib diisi",
    });
  }

  // Cek apakah kategori ada
  kategoriModel.checkKategoriExists(id, (err, result) => {
    if (err) {
      console.error("Error checking kategori exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa kategori",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan",
      });
    }

    // Update kategori
    const kategoriData = { nama_kategori };

    kategoriModel.updateKategori(id, kategoriData, (err, result) => {
      if (err) {
        console.error("Error updating kategori:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate kategori",
        });
      }

      res.status(200).json({
        success: true,
        message: "Kategori berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

// Hapus kategori
const deleteKategori = (req, res) => {
  const { id } = req.params;

  // Cek apakah kategori ada
  kategoriModel.checkKategoriExists(id, (err, result) => {
    if (err) {
      console.error("Error checking kategori exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa kategori",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan",
      });
    }

    // Hapus kategori
    kategoriModel.deleteKategori(id, (err, result) => {
      if (err) {
        console.error("Error deleting kategori:", err);

        // Cek jika ada foreign key constraint (menu masih menggunakan kategori ini)
        if (err.code === "23503") {
          return res.status(400).json({
            success: false,
            message:
              "Tidak dapat menghapus kategori karena masih digunakan oleh menu",
          });
        }

        return res.status(500).json({
          success: false,
          message: "Gagal menghapus kategori",
        });
      }

      res.status(200).json({
        success: true,
        message: "Kategori berhasil dihapus",
        data: result.rows[0],
      });
    });
  });
};

module.exports = {
  getAllKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori,
};
