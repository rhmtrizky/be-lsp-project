const laporanModel = require("../models/laporanModel");

// Validasi format tanggal
const validateDate = (dateString) => {
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
};

// Rekap pesanan mingguan
const getRekapMingguan = (req, res) => {
  const { startDate, endDate } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  laporanModel.getRekapMingguan(startDate, endDate, (err, results) => {
    if (err) {
      console.error("Error getting rekap mingguan:", err);
      return res.status(500).json({
        success: false,
        message: "Error mengambil data rekap mingguan",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Data rekap mingguan berhasil diambil",
      data: {
        periode: `${startDate} sampai ${endDate}`,
        rekap: results.rows,
      },
    });
  });
};

// Rekap pesanan bulanan
const getRekapBulanan = (req, res) => {
  const { startDate, endDate } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  laporanModel.getRekapBulanan(startDate, endDate, (err, results) => {
    if (err) {
      console.error("Error getting rekap bulanan:", err);
      return res.status(500).json({
        success: false,
        message: "Error mengambil data rekap bulanan",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Data rekap bulanan berhasil diambil",
      data: {
        periode: `${startDate} sampai ${endDate}`,
        rekap: results.rows,
      },
    });
  });
};

// Rekap pesanan harian
const getRekapHarian = (req, res) => {
  const { startDate, endDate } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  laporanModel.getRekapHarian(startDate, endDate, (err, results) => {
    if (err) {
      console.error("Error getting rekap harian:", err);
      return res.status(500).json({
        success: false,
        message: "Error mengambil data rekap harian",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Data rekap harian berhasil diambil",
      data: {
        periode: `${startDate} sampai ${endDate}`,
        rekap: results.rows,
      },
    });
  });
};

// Top menu terlaris
const getTopMenu = (req, res) => {
  const { startDate, endDate, limit } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  // Validasi limit
  const limitValue = limit ? parseInt(limit) : 10;
  if (isNaN(limitValue) || limitValue < 1 || limitValue > 100) {
    return res.status(400).json({
      success: false,
      message: "Limit harus berupa angka antara 1-100",
      data: null,
    });
  }

  laporanModel.getTopMenu(
    startDate,
    endDate,
    (err, results) => {
      if (err) {
        console.error("Error getting top menu:", err);
        return res.status(500).json({
          success: false,
          message: "Error mengambil data top menu",
          data: null,
        });
      }

      res.status(200).json({
        success: true,
        message: "Data top menu berhasil diambil",
        data: {
          periode: `${startDate} sampai ${endDate}`,
          limit: limitValue,
          top_menu: results.rows,
        },
      });
    },
    limitValue
  );
};

// Top customer terbanyak order
const getTopCustomer = (req, res) => {
  const { startDate, endDate, limit } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  // Validasi limit
  const limitValue = limit ? parseInt(limit) : 10;
  if (isNaN(limitValue) || limitValue < 1 || limitValue > 100) {
    return res.status(400).json({
      success: false,
      message: "Limit harus berupa angka antara 1-100",
      data: null,
    });
  }

  laporanModel.getTopCustomer(
    startDate,
    endDate,
    (err, results) => {
      if (err) {
        console.error("Error getting top customer:", err);
        return res.status(500).json({
          success: false,
          message: "Error mengambil data top customer",
          data: null,
        });
      }

      res.status(200).json({
        success: true,
        message: "Data top customer berhasil diambil",
        data: {
          periode: `${startDate} sampai ${endDate}`,
          limit: limitValue,
          top_customer: results.rows,
        },
      });
    },
    limitValue
  );
};

// Rekap per kategori menu
const getRekapKategori = (req, res) => {
  const { startDate, endDate } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  laporanModel.getRekapKategori(startDate, endDate, (err, results) => {
    if (err) {
      console.error("Error getting rekap kategori:", err);
      return res.status(500).json({
        success: false,
        message: "Error mengambil data rekap kategori",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Data rekap kategori berhasil diambil",
      data: {
        periode: `${startDate} sampai ${endDate}`,
        rekap_kategori: results.rows,
      },
    });
  });
};

// Dashboard summary untuk overview
const getDashboardSummary = (req, res) => {
  laporanModel.getDashboardSummary((err, results) => {
    if (err) {
      console.error("Error getting dashboard summary:", err);
      return res.status(500).json({
        success: false,
        message: "Error mengambil data dashboard summary",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Data dashboard summary berhasil diambil",
      data: results.rows[0] || {},
    });
  });
};

// Quick insights (analisis cepat untuk periode tertentu)
const getQuickInsights = (req, res) => {
  const { startDate, endDate } = req.query;

  // Validasi parameter
  if (!startDate || !endDate) {
    return res.status(400).json({
      success: false,
      message: "Parameter startDate dan endDate harus diisi",
      data: null,
    });
  }

  if (!validateDate(startDate) || !validateDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Format tanggal harus YYYY-MM-DD",
      data: null,
    });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Start date tidak boleh lebih besar dari end date",
      data: null,
    });
  }

  // Ambil data dari berbagai fungsi untuk insights lengkap
  const insights = {};
  let completedQueries = 0;
  const totalQueries = 3;

  // Helper function untuk check completion
  const checkCompletion = () => {
    completedQueries++;
    if (completedQueries === totalQueries) {
      res.status(200).json({
        success: true,
        message: "Data quick insights berhasil diambil",
        data: {
          periode: `${startDate} sampai ${endDate}`,
          insights: insights,
        },
      });
    }
  };

  // Get rekap harian untuk trend
  laporanModel.getRekapHarian(startDate, endDate, (err, results) => {
    if (err) {
      insights.daily_trend = null;
    } else {
      insights.daily_trend = results.rows;
    }
    checkCompletion();
  });

  // Get top menu
  laporanModel.getTopMenu(
    startDate,
    endDate,
    (err, results) => {
      if (err) {
        insights.best_sellers = null;
      } else {
        insights.best_sellers = results.rows.slice(0, 5); // Top 5 saja
      }
      checkCompletion();
    },
    5
  );

  // Get rekap kategori
  laporanModel.getRekapKategori(startDate, endDate, (err, results) => {
    if (err) {
      insights.category_performance = null;
    } else {
      insights.category_performance = results.rows;
    }
    checkCompletion();
  });
};

module.exports = {
  getRekapMingguan,
  getRekapBulanan,
  getRekapHarian,
  getTopMenu,
  getTopCustomer,
  getRekapKategori,
  getDashboardSummary,
  getQuickInsights,
};
