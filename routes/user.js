const express = require("express");
const userController = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Middleware - Semua routes di bawah ini butuh authentication dan role Admin
router.use(protect);
router.use(authorize("admin"));

// POST /api/users - Buat pelanggan baru (oleh Admin)
router.post("/", userController.createCustomer);

// POST /api/users/create-user - Buat user baru (oleh Admin)
router.post("/create-user", userController.createUser);

// GET /api/users - Ambil semua users
router.get("/", userController.getAllUsers);

// GET /api/users/:id - Ambil user berdasarkan ID
router.get("/:id", userController.getUserById);

// PUT /api/users/:id - Update user
router.put("/:id", userController.updateUser);

// DELETE /api/users/:id - Hapus user
router.delete("/:id", userController.deleteUser);

module.exports = router;
