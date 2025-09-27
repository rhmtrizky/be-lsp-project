const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Impor Rute
const kategoriRoutes = require("./routes/kategori");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const pelangganRoutes = require("./routes/pelanggan");
const menuRoutes = require("./routes/menu");
const pesananRoutes = require("./routes/pesanan");
const laporanRoutes = require("./routes/laporan");

const app = express();
const PORT = process.env.PORT || 3001;

// CORS Configuration
const corsOptions = {
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// Rute dasar
app.get("/", (req, res) => {
  res.send("API Dapur Bunda Bahagia Siap!");
});

// Gunakan Rute
app.use("/api/kategori", kategoriRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pelanggan", pelangganRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/pesanan", pesananRoutes);
app.use("/api/laporan", laporanRoutes);

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
