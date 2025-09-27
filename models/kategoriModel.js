const db = require("../config/db");

// Ambil semua kategori
const getAllKategori = (callback) => {
  const query = `SELECT * FROM kategori ORDER BY id_kategori ASC`;
  db.query(query, callback);
};

// Ambil kategori berdasarkan ID
const getKategoriById = (id, callback) => {
  const query = `SELECT * FROM kategori WHERE id_kategori = $1`;
  db.query(query, [id], callback);
};

// Buat kategori baru
const createKategori = (kategoriData, callback) => {
  const { nama_kategori } = kategoriData;
  const query = `INSERT INTO kategori (nama_kategori) VALUES ($1) RETURNING *`;
  db.query(query, [nama_kategori], callback);
};

// Update kategori
const updateKategori = (id, kategoriData, callback) => {
  const { nama_kategori } = kategoriData;
  const query = `UPDATE kategori SET nama_kategori = $1 WHERE id_kategori = $2 RETURNING *`;
  db.query(query, [nama_kategori, id], callback);
};

// Hapus kategori
const deleteKategori = (id, callback) => {
  const query = `DELETE FROM kategori WHERE id_kategori = $1 RETURNING *`;
  db.query(query, [id], callback);
};

// Cek apakah kategori ada
const checkKategoriExists = (id, callback) => {
  const query = `SELECT id_kategori FROM kategori WHERE id_kategori = $1`;
  db.query(query, [id], callback);
};

module.exports = {
  getAllKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori,
  checkKategoriExists,
};
