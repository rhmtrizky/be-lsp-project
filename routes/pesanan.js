const express = require("express");
const pesananController = require("../controllers/pesananController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Semua endpoint pesanan wajib login
router.use(protect);

// GET /api/pesanan - Ambil semua pesanan
router.get("/", pesananController.getAllPesanan);

// GET /api/pesanan/stats - Statistik pesanan
router.get("/stats", pesananController.getPesananStats);

// GET /api/pesanan/check-stok - Cek stok menu sebelum pesan
// Query params: id_menu, jumlah
// Contoh: /api/pesanan/check-stok?id_menu=1&jumlah=2
router.get("/check-stok", pesananController.checkStokMenu);

// GET /api/pesanan/:id/detail - Ambil header + detail items
router.get("/:id/detail", pesananController.getPesananDetail);

// GET /api/pesanan/:id - Ambil pesanan berdasarkan ID
router.get("/:id", pesananController.getPesananById);

// GET /api/pesanan/user/:id_user - Ambil pesanan berdasarkan user
router.get("/user/:id_user", pesananController.getPesananByUser);

// GET /api/pesanan/pembayaran/:status_pembayaran - Ambil pesanan berdasarkan status pembayaran
router.get(
  "/pembayaran/:status_pembayaran",
  pesananController.getPesananByStatusPembayaran
);

// POST /api/pesanan - Buat pesanan baru
router.post("/", pesananController.createPesanan);

// POST /api/pesanan/multi - Buat pesanan multi-item
router.post("/multi", pesananController.createPesananMulti);

// PUT /api/pesanan/:id - Update pesanan
router.put("/:id", pesananController.updatePesanan);

// PATCH /api/pesanan/:id/pembayaran - Update status pembayaran
router.patch("/:id/pembayaran", pesananController.updateStatusPembayaran);

// DELETE /api/pesanan/:id - Hapus pesanan
router.delete("/:id", pesananController.deletePesanan);

module.exports = router;
