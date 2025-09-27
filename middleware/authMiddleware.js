const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware untuk memverifikasi token
exports.protect = (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer")) {
    try {
      // Ambil token dari header 'Bearer <token>'
      token = authHeader.split(" ")[1];

      // Verifikasi token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Simpan payload user (tanpa password) ke object request
      // agar bisa diakses di controller selanjutnya
      req.user = decoded;
      next();
    } catch (error) {
      console.error(error);
      return res
        .status(401)
        .json({ message: "Tidak terautentikasi, token tidak valid" });
    }
  }

  if (!token) {
    return res
      .status(401)
      .json({ message: "Tidak terautentikasi, tidak ada token" });
  }
};

// Middleware untuk otorisasi berdasarkan role
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' tidak diizinkan untuk mengakses sumber daya ini`,
      });
    }
    next();
  };
};
