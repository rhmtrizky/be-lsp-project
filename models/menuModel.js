const db = require("../config/db");

// Buat menu baru
const createMenu = (menuData, callback) => {
  const { id_kategori, nama_menu, harga, stok = 0 } = menuData;

  const query = `
    INSERT INTO menu (id_kategori, nama_menu, harga, stok) 
    VALUES ($1, $2, $3, $4) 
    RETURNING *
  `;

  const stokValue = Number.isFinite(stok) ? stok : parseInt(stok, 10) || 0;
  db.query(query, [id_kategori, nama_menu, harga, stokValue], callback);
};

// Ambil semua menu dengan informasi kategori
const getAllMenu = (callback) => {
  const query = `
    SELECT m.*, k.nama_kategori 
    FROM menu m 
    LEFT JOIN kategori k ON m.id_kategori = k.id_kategori 
    ORDER BY m.id_menu ASC
  `;

  db.query(query, callback);
};

// Ambil menu berdasarkan ID
const getMenuById = (id, callback) => {
  const query = `
    SELECT m.*, k.nama_kategori 
    FROM menu m 
    LEFT JOIN kategori k ON m.id_kategori = k.id_kategori 
    WHERE m.id_menu = $1
  `;

  db.query(query, [id], callback);
};

// Ambil menu berdasarkan kategori
const getMenuByKategori = (id_kategori, callback) => {
  const query = `
    SELECT m.*, k.nama_kategori 
    FROM menu m 
    LEFT JOIN kategori k ON m.id_kategori = k.id_kategori 
    WHERE m.id_kategori = $1 
    ORDER BY m.nama_menu ASC
  `;

  db.query(query, [id_kategori], callback);
};

// Update menu
const updateMenu = (id, menuData, callback) => {
  const { id_kategori, nama_menu, harga, stok } = menuData;

  const query = `
    UPDATE menu 
    SET id_kategori = $1, nama_menu = $2, harga = $3, stok = $4 
    WHERE id_menu = $5 
    RETURNING *
  `;

  const stokValue = Number.isFinite(stok) ? stok : parseInt(stok, 10);
  db.query(query, [id_kategori, nama_menu, harga, stokValue, id], callback);
};

// Hapus menu
const deleteMenu = (id, callback) => {
  const query = `DELETE FROM menu WHERE id_menu = $1 RETURNING *`;
  db.query(query, [id], callback);
};

// Cek apakah menu ada
const checkMenuExists = (id, callback) => {
  const query = `SELECT id_menu FROM menu WHERE id_menu = $1`;
  db.query(query, [id], callback);
};

// Update stok menu
const updateStokMenu = (id, stok, callback) => {
  const query = `
    UPDATE menu 
    SET stok = $1 
    WHERE id_menu = $2 
    RETURNING *
  `;

  const stokValue = Number.isFinite(stok) ? stok : parseInt(stok, 10);
  db.query(query, [stokValue, id], callback);
};

// Cek stok menu tersedia (untuk numeric stok)
const checkStokTersedia = (id, jumlah_pesanan, callback) => {
  const query = `
    SELECT id_menu, nama_menu, harga, stok 
    FROM menu 
    WHERE id_menu = $1
  `;

  db.query(query, [id], (err, result) => {
    if (err) {
      return callback(err, null);
    }

    if (result.rows.length === 0) {
      return callback(null, {
        available: false,
        message: "Menu tidak ditemukan",
      });
    }

    const menu = result.rows[0];
    const stokTersedia = parseInt(menu.stok);

    // Cek apakah stok cukup
    if (stokTersedia >= jumlah_pesanan) {
      return callback(null, {
        available: true,
        menu: menu,
        stok_tersisa: stokTersedia,
      });
    } else {
      return callback(null, {
        available: false,
        message: `Stok ${menu.nama_menu} tidak mencukupi. Tersedia: ${stokTersedia}, Diminta: ${jumlah_pesanan}`,
      });
    }
  });
};

// Kurangi stok menu setelah pesanan dibuat
const kurangiStokMenu = (id, jumlah_pesanan, callback) => {
  // Pertama ambil data menu
  const getMenuQuery = `SELECT stok, nama_menu FROM menu WHERE id_menu = $1`;

  db.query(getMenuQuery, [id], (err, result) => {
    if (err) {
      return callback(err, null);
    }

    if (result.rows.length === 0) {
      return callback(new Error("Menu tidak ditemukan"), null);
    }

    const menu = result.rows[0];
    const stokSekarang = parseInt(menu.stok);
    const stokBaru = stokSekarang - jumlah_pesanan;

    // Update stok
    const updateQuery = `
      UPDATE menu 
      SET stok = $1 
      WHERE id_menu = $2 
      RETURNING *
    `;

    db.query(updateQuery, [stokBaru, id], (err, updateResult) => {
      if (err) {
        return callback(err, null);
      }

      callback(null, {
        message: `Stok ${menu.nama_menu} berhasil dikurangi dari ${stokSekarang} menjadi ${stokBaru}`,
        updated: true,
        stok_lama: stokSekarang,
        stok_baru: stokBaru,
        menu: updateResult.rows[0],
      });
    });
  });
};

module.exports = {
  createMenu,
  getAllMenu,
  getMenuById,
  getMenuByKategori,
  updateMenu,
  deleteMenu,
  checkMenuExists,
  updateStokMenu,
  checkStokTersedia,
  kurangiStokMenu,
};
