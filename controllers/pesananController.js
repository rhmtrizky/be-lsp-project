const pesananModel = require("../models/pesananModel");

// Buat pesanan baru (single item), dengan dukungan id_customer & metode_pembayaran
const createPesanan = (req, res) => {
  const {
    id_user = req.user?.id || null,
    id_customer = null,
    id_menu,
    jumlah,
    catatan,
    metode_pembayaran,
    status_pembayaran,
  } = req.body || {};

  // Validasi input
  if (!id_menu || !jumlah) {
    return res.status(400).json({
      success: false,
      message: "id_menu dan jumlah wajib diisi",
      data: null,
    });
  }

  // Validasi jumlah harus positif
  if (jumlah <= 0) {
    return res.status(400).json({
      success: false,
      message: "Jumlah harus lebih besar dari 0",
      data: null,
    });
  }

  // Validasi status pembayaran jika disediakan
  if (status_pembayaran) {
    const allowedPaymentStatuses = ["Belum Bayar", "Sudah Bayar"];
    if (!allowedPaymentStatuses.includes(status_pembayaran)) {
      return res.status(400).json({
        success: false,
        message:
          "Status pembayaran tidak valid. Pilih: Belum Bayar atau Sudah Bayar",
        data: null,
      });
    }
  }

  const pesananData = {
    id_user,
    id_customer,
    id_menu,
    jumlah,
    catatan,
    metode_pembayaran,
    status_pembayaran,
  };

  // Menggunakan fungsi createPesanan yang sudah otomatis cek dan kurangi stok
  pesananModel.createPesanan(pesananData, (err, result) => {
    if (err) {
      console.error("Error creating pesanan:", err);

      // Cek jika error stok tidak mencukupi
      if (err.code === "INSUFFICIENT_STOCK") {
        return res.status(400).json({
          success: false,
          message: err.message,
          data: null,
        });
      }

      // Cek jika error foreign key constraint
      if (err.code === "23503") {
        return res.status(400).json({
          success: false,
          message: "ID User atau ID Menu tidak valid",
          data: null,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Gagal membuat pesanan",
        data: null,
      });
    }

    res.status(201).json({
      success: true,
      message: "Pesanan berhasil dibuat dan stok telah diperbarui",
      data: {
        pesanan: result.pesanan,
        stok_info: result.stok_info,
      },
    });
  });
};

// Buat pesanan multi-item: body { id_user?, id_customer?, catatan?, metode_pembayaran?, status_pembayaran?, items: [{id_menu, jumlah}, ...] }
const createPesananMulti = (req, res) => {
  const {
    id_user = req.user?.id || null,
    id_customer = null,
    catatan = null,
    metode_pembayaran = null,
    status_pembayaran = "Belum Bayar",
    items = [],
  } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Items wajib diisi minimal 1",
    });
  }

  for (const it of items) {
    if (!it?.id_menu || !it?.jumlah || it.jumlah <= 0) {
      return res.status(400).json({
        success: false,
        message: "Setiap item wajib memiliki id_menu dan jumlah > 0",
      });
    }
  }

  // Normalisasi & validasi status pembayaran
  const allowedPaymentStatuses = ["Belum Bayar", "Sudah Bayar"];
  let normalizedStatusPembayaran = status_pembayaran;
  // Terima alias 'Lunas' dari frontend lama -> map ke 'Sudah Bayar'
  if (normalizedStatusPembayaran === "Lunas") {
    normalizedStatusPembayaran = "Sudah Bayar";
  }
  if (!allowedPaymentStatuses.includes(normalizedStatusPembayaran)) {
    return res.status(400).json({
      success: false,
      message:
        "Status pembayaran tidak valid. Pilih: Belum Bayar atau Sudah Bayar",
    });
  }

  const pesananData = {
    id_user,
    id_customer,
    catatan,
    metode_pembayaran,
    status_pembayaran: normalizedStatusPembayaran,
  };

  pesananModel.createPesananMulti(pesananData, items, (err, result) => {
    if (err) {
      console.error("Error creating pesanan multi:", err);
      if (
        err.code === "INSUFFICIENT_STOCK" ||
        err.code === "INVALID_ITEM" ||
        err.code === "INVALID_ITEMS"
      ) {
        return res.status(400).json({ success: false, message: err.message });
      }
      if (err.code === "23503") {
        return res
          .status(400)
          .json({ success: false, message: "ID referensi tidak valid" });
      }
      return res
        .status(500)
        .json({ success: false, message: "Gagal membuat pesanan multi" });
    }
    return res.status(201).json({
      success: true,
      message: "Pesanan multi berhasil dibuat",
      data: result,
    });
  });
};

// Ambil semua pesanan
const getAllPesanan = (req, res) => {
  pesananModel.getAllPesanan((err, result) => {
    if (err) {
      console.error("Error getting all pesanan:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data pesanan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data pesanan berhasil diambil",
      data: result.rows,
    });
  });
};

// Ambil pesanan berdasarkan ID
const getPesananById = (req, res) => {
  const { id } = req.params;

  pesananModel.getPesananById(id, (err, result) => {
    if (err) {
      console.error("Error getting pesanan by id:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data pesanan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pesanan tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data pesanan berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Ambil detail pesanan (header + items)
const getPesananDetail = (req, res) => {
  const { id } = req.params;
  pesananModel.getPesananDetailById(id, (err, result) => {
    if (err) {
      console.error("Error getting pesanan detail:", err);
      return res
        .status(500)
        .json({ success: false, message: "Gagal mengambil detail pesanan" });
    }
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    return res.status(200).json({
      success: true,
      message: "Detail pesanan berhasil diambil",
      data: result,
    });
  });
};

// Ambil pesanan berdasarkan user
const getPesananByUser = (req, res) => {
  const { id_user } = req.params;

  pesananModel.getPesananByUser(id_user, (err, result) => {
    if (err) {
      console.error("Error getting pesanan by user:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data pesanan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Data pesanan berhasil diambil",
      data: result.rows,
    });
  });
};

// Ambil pesanan berdasarkan status pembayaran
const getPesananByStatusPembayaran = (req, res) => {
  const { status_pembayaran } = req.params;

  // Validasi status pembayaran yang diizinkan
  const allowedPaymentStatuses = ["Belum Bayar", "Sudah Bayar"];
  if (!allowedPaymentStatuses.includes(status_pembayaran)) {
    return res.status(400).json({
      success: false,
      message:
        "Status pembayaran tidak valid. Pilih: Belum Bayar atau Sudah Bayar",
    });
  }

  pesananModel.getPesananByStatusPembayaran(
    status_pembayaran,
    (err, result) => {
      if (err) {
        console.error("Error getting pesanan by status pembayaran:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal mengambil data pesanan",
        });
      }

      res.status(200).json({
        success: true,
        message: "Data pesanan berhasil diambil",
        data: result.rows,
      });
    }
  );
};

// Update pesanan (tanpa status)
const updatePesanan = (req, res) => {
  const { id } = req.params;
  const { id_user, id_menu, jumlah, catatan, status_pembayaran } = req.body;

  // Validasi input
  if (!id_user || !id_menu || !jumlah || !status_pembayaran) {
    return res.status(400).json({
      success: false,
      message: "id_user, id_menu, jumlah, dan status_pembayaran wajib diisi",
    });
  }

  // Validasi jumlah harus positif
  if (jumlah <= 0) {
    return res.status(400).json({
      success: false,
      message: "Jumlah harus lebih besar dari 0",
    });
  }

  // Validasi status pembayaran yang diizinkan
  const allowedPaymentStatuses = ["Belum Bayar", "Sudah Bayar"];
  if (!allowedPaymentStatuses.includes(status_pembayaran)) {
    return res.status(400).json({
      success: false,
      message:
        "Status pembayaran tidak valid. Pilih: Belum Bayar atau Sudah Bayar",
    });
  }

  // Cek apakah pesanan ada
  pesananModel.checkPesananExists(id, (err, result) => {
    if (err) {
      console.error("Error checking pesanan exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pesanan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pesanan tidak ditemukan",
      });
    }

    // Update pesanan
    const pesananData = {
      id_user,
      id_menu,
      jumlah,
      catatan,
      status_pembayaran,
    };

    pesananModel.updatePesanan(id, pesananData, (err, result) => {
      if (err) {
        console.error("Error updating pesanan:", err);

        // Cek jika error foreign key constraint
        if (err.code === "23503") {
          return res.status(400).json({
            success: false,
            message: "ID User atau ID Menu tidak valid",
          });
        }

        return res.status(500).json({
          success: false,
          message: "Gagal mengupdate pesanan",
        });
      }

      res.status(200).json({
        success: true,
        message: "Pesanan berhasil diupdate",
        data: result.rows[0],
      });
    });
  });
};

// Update status pembayaran
const updateStatusPembayaran = (req, res) => {
  const { id } = req.params;
  const { status_pembayaran } = req.body;

  // Validasi input
  if (!status_pembayaran) {
    return res.status(400).json({
      success: false,
      message: "Status pembayaran wajib diisi",
    });
  }

  // Validasi status pembayaran yang diizinkan
  const allowedPaymentStatuses = ["Belum Bayar", "Sudah Bayar"];
  if (!allowedPaymentStatuses.includes(status_pembayaran)) {
    return res.status(400).json({
      success: false,
      message:
        "Status pembayaran tidak valid. Pilih: Belum Bayar atau Sudah Bayar",
    });
  }

  // Cek apakah pesanan ada
  pesananModel.checkPesananExists(id, (err, result) => {
    if (err) {
      console.error("Error checking pesanan exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pesanan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pesanan tidak ditemukan",
      });
    }

    // Update status pembayaran
    pesananModel.updateStatusPembayaran(
      id,
      status_pembayaran,
      (err, result) => {
        if (err) {
          console.error("Error updating status pembayaran:", err);
          return res.status(500).json({
            success: false,
            message: "Gagal mengupdate status pembayaran",
          });
        }

        res.status(200).json({
          success: true,
          message: "Status pembayaran berhasil diupdate",
          data: result.rows[0],
        });
      }
    );
  });
};

// Hapus pesanan
const deletePesanan = (req, res) => {
  const { id } = req.params;

  // Cek apakah pesanan ada
  pesananModel.checkPesananExists(id, (err, result) => {
    if (err) {
      console.error("Error checking pesanan exists:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa pesanan",
      });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pesanan tidak ditemukan",
      });
    }

    // Hapus pesanan
    pesananModel.deletePesanan(id, (err, result) => {
      if (err) {
        console.error("Error deleting pesanan:", err);
        return res.status(500).json({
          success: false,
          message: "Gagal menghapus pesanan",
        });
      }

      res.status(200).json({
        success: true,
        message: "Pesanan berhasil dihapus",
        data: result.rows[0],
      });
    });
  });
};

// Statistik pesanan
const getPesananStats = (req, res) => {
  pesananModel.getPesananStats((err, result) => {
    if (err) {
      console.error("Error getting pesanan stats:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil statistik pesanan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Statistik pesanan berhasil diambil",
      data: result.rows[0],
    });
  });
};

// Cek stok menu sebelum membuat pesanan
const checkStokMenu = (req, res) => {
  const { id_menu, jumlah } = req.query;

  // Validasi input
  if (!id_menu || !jumlah) {
    return res.status(400).json({
      success: false,
      message: "id_menu dan jumlah wajib diisi",
      data: null,
    });
  }

  // Validasi jumlah harus positif
  if (jumlah <= 0) {
    return res.status(400).json({
      success: false,
      message: "Jumlah harus lebih besar dari 0",
      data: null,
    });
  }

  const menuModel = require("../models/menuModel");

  menuModel.checkStokTersedia(id_menu, parseInt(jumlah), (err, result) => {
    if (err) {
      console.error("Error checking stok:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengecek stok menu",
        data: null,
      });
    }

    if (result.available) {
      res.status(200).json({
        success: true,
        message: "Stok tersedia untuk pesanan",
        data: {
          available: true,
          menu: result.menu,
          stok_tersisa: result.stok_tersisa,
        },
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        data: {
          available: false,
        },
      });
    }
  });
};

module.exports = {
  createPesanan,
  createPesananMulti,
  getAllPesanan,
  getPesananById,
  getPesananDetail,
  getPesananByUser,
  getPesananByStatusPembayaran,
  updatePesanan,
  updateStatusPembayaran,
  deletePesanan,
  getPesananStats,
  checkStokMenu,
};
