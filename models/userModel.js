const db = require("../config/db");

// Buat user baru
const createUser = (userData, callback) => {
  const { fullname, username, password, role } = userData;
  const query = `
    INSERT INTO users (fullname, username, password, role) 
    VALUES ($1, $2, $3, $4) 
    RETURNING id_user, fullname, username, role
  `;
  db.query(query, [fullname, username, password, role], callback);
};

// Cari user berdasarkan username
const findUserByUsername = (username, callback) => {
  const query = `SELECT * FROM users WHERE username = $1`;
  db.query(query, [username], callback);
};

// Ambil semua pekanggan
const getAllPelanggan = (callback) => {
  const query = `
    SELECT id_customer, fullname, no_hp, created_at
    FROM pelanggan 
    ORDER BY id_customer ASC
  `;
  db.query(query, callback);
};

// Ambil semua user
const getAllUsers = (callback) => {
  const query = `
    SELECT id_user, fullname, username, role, created_at
    FROM users 
    ORDER BY id_user ASC
  `;
  db.query(query, callback);
};

// Ambil user berdasarkan ID
const getUserById = (id, callback) => {
  const query = `
    SELECT id_user, fullname, username, role 
    FROM users 
    WHERE id_user = $1
  `;
  db.query(query, [id], callback);
};

// Update user
const updateUser = (id, userData, callback) => {
  const { fullname, username, role } = userData;
  const query = `
    UPDATE users 
    SET fullname = $1, username = $2, role = $3 
    WHERE id_user = $4 
    RETURNING id_user, fullname, username, role
  `;
  db.query(query, [fullname, username, role, id], callback);
};

// Hapus user
const deleteUser = (id, callback) => {
  const query = `
    DELETE FROM users 
    WHERE id_user = $1 
    RETURNING id_user, username
  `;
  db.query(query, [id], callback);
};

// Cek apakah user ada
const checkUserExists = (id, callback) => {
  const query = `SELECT id_user FROM users WHERE id_user = $1`;
  db.query(query, [id], callback);
};

module.exports = {
  createUser,
  findUserByUsername,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  checkUserExists,
  getAllPelanggan,
};

// ========== Pelanggan (Customer) helpers ==========
// Insert pelanggan (fullname, no_hp)
const createPelanggan = (pelangganData, callback) => {
  const { fullname, no_hp } = pelangganData;
  const query = `
    INSERT INTO pelanggan (fullname, no_hp)
    VALUES ($1, $2)
    RETURNING *
  `;
  db.query(query, [fullname, no_hp], callback);
};

// Cek pelanggan by no_hp
const findPelangganByNoHp = (no_hp, callback) => {
  const query = `SELECT id_customer FROM pelanggan WHERE no_hp = $1`;
  db.query(query, [no_hp], callback);
};

// Ambil pelanggan berdasarkan ID
const getPelangganById = (id, callback) => {
  const query = `
    SELECT id_customer, fullname, no_hp, created_at
    FROM pelanggan 
    WHERE id_customer = $1
  `;
  db.query(query, [id], callback);
};

// Update pelanggan
const updatePelanggan = (id, pelangganData, callback) => {
  const { fullname, no_hp } = pelangganData;
  const query = `
    UPDATE pelanggan 
    SET fullname = $1, no_hp = $2 
    WHERE id_customer = $3 
    RETURNING id_customer, fullname, no_hp, created_at
  `;
  db.query(query, [fullname, no_hp, id], callback);
};

// Hapus pelanggan
const deletePelanggan = (id, callback) => {
  const query = `
    DELETE FROM pelanggan 
    WHERE id_customer = $1 
    RETURNING id_customer, fullname, no_hp
  `;
  db.query(query, [id], callback);
};

// Cek apakah pelanggan ada
const checkPelangganExists = (id, callback) => {
  const query = `SELECT id_customer FROM pelanggan WHERE id_customer = $1`;
  db.query(query, [id], callback);
};

module.exports.createPelanggan = createPelanggan;
module.exports.findPelangganByNoHp = findPelangganByNoHp;
module.exports.getPelangganById = getPelangganById;
module.exports.updatePelanggan = updatePelanggan;
module.exports.deletePelanggan = deletePelanggan;
module.exports.checkPelangganExists = checkPelangganExists;
