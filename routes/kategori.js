const express = require("express");
const kategoriController = require("../controllers/kategoriController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Semua endpoint kategori wajib login
router.use(protect);

// GET /api/kategori - Ambil semua kategori
router.get("/", kategoriController.getAllKategori);

// GET /api/kategori/:id - Ambil kategori berdasarkan ID
router.get("/:id", kategoriController.getKategoriById);

// POST /api/kategori - Buat kategori baru
router.post("/", kategoriController.createKategori);

// PUT /api/kategori/:id - Update kategori
router.put("/:id", kategoriController.updateKategori);

// DELETE /api/kategori/:id - Hapus kategori
router.delete("/:id", kategoriController.deleteKategori);

module.exports = router;
