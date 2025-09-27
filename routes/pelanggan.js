const express = require("express");
const userController = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", userController.getAllPelanggan);

router.get("/:id", userController.getPelangganById);

router.put("/:id", userController.updatePelanggan);

router.delete("/:id", userController.deletePelanggan);

module.exports = router;
