const express = require("express");
const router = express.Router();
const laporanController = require("../controllers/laporanController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Middleware - semua route laporan butuh authentication dan role Admin/Manager
router.use(protect);
router.use(authorize("admin", "manager"));

// GET /api/laporan/dashboard - Dashboard summary (overview singkat)
router.get("/dashboard", laporanController.getDashboardSummary);

// GET /api/laporan/mingguan - Rekap pesanan per minggu
// Query params: startDate, endDate (format: YYYY-MM-DD)
// Contoh: /api/laporan/mingguan?startDate=2024-01-01&endDate=2024-12-31
router.get("/mingguan", laporanController.getRekapMingguan);

// GET /api/laporan/bulanan - Rekap pesanan per bulan
// Query params: startDate, endDate (format: YYYY-MM-DD)
// Contoh: /api/laporan/bulanan?startDate=2024-01-01&endDate=2024-12-31
router.get("/bulanan", laporanController.getRekapBulanan);

// GET /api/laporan/harian - Rekap pesanan per hari
// Query params: startDate, endDate (format: YYYY-MM-DD)
// Contoh: /api/laporan/harian?startDate=2024-01-01&endDate=2024-01-31
router.get("/harian", laporanController.getRekapHarian);

// GET /api/laporan/top-menu - Menu terlaris
// Query params: startDate, endDate, limit (optional, default 10)
// Contoh: /api/laporan/top-menu?startDate=2024-01-01&endDate=2024-12-31&limit=5
router.get("/top-menu", laporanController.getTopMenu);

// GET /api/laporan/top-customer - Customer yang paling sering order
// Query params: startDate, endDate, limit (optional, default 10)
// Contoh: /api/laporan/top-customer?startDate=2024-01-01&endDate=2024-12-31&limit=5
router.get("/top-customer", laporanController.getTopCustomer);

// GET /api/laporan/kategori - Rekap penjualan per kategori menu
// Query params: startDate, endDate (format: YYYY-MM-DD)
// Contoh: /api/laporan/kategori?startDate=2024-01-01&endDate=2024-12-31
router.get("/kategori", laporanController.getRekapKategori);

// GET /api/laporan/insights - Quick insights untuk analisis cepat
// Query params: startDate, endDate (format: YYYY-MM-DD)
// Menggabungkan data dari beberapa endpoint untuk insight menyeluruh
// Contoh: /api/laporan/insights?startDate=2024-01-01&endDate=2024-01-31
router.get("/insights", laporanController.getQuickInsights);

module.exports = router;
