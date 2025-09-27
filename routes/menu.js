const express = require("express");
const menuController = require("../controllers/menuController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Semua endpoint menu wajib login
router.use(protect);

// GET /api/menu - Ambil semua menu
router.get("/", menuController.getAllMenu);

// GET /api/menu/:id - Ambil menu berdasarkan ID
router.get("/:id", menuController.getMenuById);

// GET /api/menu/kategori/:id_kategori - Ambil menu berdasarkan kategori
router.get("/kategori/:id_kategori", menuController.getMenuByKategori);

// POST /api/menu - Buat menu baru
router.post("/", menuController.createMenu);

// PUT /api/menu/:id - Update menu
router.put("/:id", menuController.updateMenu);

// PATCH /api/menu/:id/stok - Update stok menu
router.patch("/:id/stok", menuController.updateStokMenu);

// DELETE /api/menu/:id - Hapus menu
router.delete("/:id", menuController.deleteMenu);

module.exports = router;
