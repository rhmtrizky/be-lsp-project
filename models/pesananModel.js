const db = require("../config/db");

// Buat pesanan multi item memakai detail_pesanan
// pesananData: { id_user, id_customer, catatan, metode_pembayaran, status_pembayaran }
// items: Array<{ id_menu, jumlah }>
const createPesananMulti = (pesananData, items, callback) => {
  const {
    id_user = null,
    id_customer = null,
    catatan = null,
    metode_pembayaran = null,
    status_pembayaran = "Belum Bayar",
  } = pesananData || {};

  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error("Items pesanan wajib diisi dan minimal 1 item");
    err.code = "INVALID_ITEMS";
    return callback(err);
  }

  // Validasi item
  for (const it of items) {
    if (!it?.id_menu || !it?.jumlah || it.jumlah <= 0) {
      const err = new Error(
        "Setiap item wajib memiliki id_menu dan jumlah > 0"
      );
      err.code = "INVALID_ITEM";
      return callback(err);
    }
  }

  db.connect((connErr, client, release) => {
    if (connErr) return callback(connErr);

    const rollback = (err) => {
      client.query("ROLLBACK", () => {
        release();
        callback(err);
      });
    };

    client.query("BEGIN", async (beginErr) => {
      if (beginErr) return rollback(beginErr);

      try {
        // Lock menu rows and validate stock, compute totals
        let totalHarga = 0;
        const menuCache = new Map();

        for (const it of items) {
          const { id_menu, jumlah } = it;
          // Ambil harga & stok saat ini, kunci baris untuk update stok
          const menuRes = await client.query(
            "SELECT id_menu, nama_menu, harga, stok FROM menu WHERE id_menu = $1 FOR UPDATE",
            [id_menu]
          );
          if (menuRes.rows.length === 0) {
            const err = new Error(`Menu id ${id_menu} tidak ditemukan`);
            err.code = "MENU_NOT_FOUND";
            throw err;
          }
          const menu = menuRes.rows[0];
          const stokTersedia = parseInt(menu.stok, 10);
          if (stokTersedia < jumlah) {
            const err = new Error(
              `Stok ${menu.nama_menu} tidak mencukupi. Tersedia: ${stokTersedia}, Diminta: ${jumlah}`
            );
            err.code = "INSUFFICIENT_STOCK";
            throw err;
          }
          const subtotal = Number(menu.harga) * Number(jumlah);
          totalHarga += subtotal;
          menuCache.set(id_menu, { ...menu, subtotal, jumlah });
        }

        // Insert pesanan header
        const insertHeaderCols = [
          "id_user",
          "id_customer",
          "catatan",
          "metode_pembayaran",
          "status_pembayaran",
          "total_harga",
        ];
        const insertHeaderVals = [
          id_user,
          id_customer,
          catatan,
          metode_pembayaran,
          status_pembayaran,
          totalHarga,
        ];
        const placeholders = insertHeaderVals
          .map((_, i) => `$${i + 1}`)
          .join(", ");
        const headerSql = `INSERT INTO pesanan (${insertHeaderCols.join(
          ", "
        )}) VALUES (${placeholders}) RETURNING *`;
        const headerRes = await client.query(headerSql, insertHeaderVals);
        const pesanan = headerRes.rows[0];

        // Insert detail_pesanan + kurangi stok
        const itemsInserted = [];
        for (const it of items) {
          const { id_menu, jumlah } = it;
          const info = menuCache.get(id_menu);
          const subtotal = info.subtotal;

          // Insert detail pesanan
          const itemSql =
            "INSERT INTO detail_pesanan (id_pesanan, id_menu, jumlah, subtotal) VALUES ($1, $2, $3, $4) RETURNING *";
          const itemRes = await client.query(itemSql, [
            pesanan.id_pesanan,
            id_menu,
            jumlah,
            subtotal,
          ]);
          itemsInserted.push(itemRes.rows[0]);

          // Kurangi stok menu
          await client.query(
            "UPDATE menu SET stok = stok - $1 WHERE id_menu = $2",
            [jumlah, id_menu]
          );
        }

        await client.query("COMMIT");
        release();
        callback(null, { pesanan, items: itemsInserted });
      } catch (e) {
        rollback(e);
      }
    });
  });
};

// Buat pesanan baru dengan otomatis cek dan kurangi stok
const createPesanan = (pesananData, callback) => {
  const {
    id_user,
    id_menu,
    jumlah,
    catatan = null,
    status_pembayaran = "Belum Bayar",
  } = pesananData;

  const menuModel = require("./menuModel");

  // Cek stok terlebih dahulu
  menuModel.checkStokTersedia(id_menu, jumlah, (err, stokResult) => {
    if (err) {
      return callback(err, null);
    }

    if (!stokResult.available) {
      const error = new Error(stokResult.message);
      error.code = "INSUFFICIENT_STOCK";
      return callback(error, null);
    }

    // Jika stok cukup, buat pesanan
    const query = `
      INSERT INTO pesanan (id_user, id_menu, jumlah, catatan, status_pembayaran) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING *
    `;

    db.query(
      query,
      [id_user, id_menu, jumlah, catatan, status_pembayaran],
      (err, result) => {
        if (err) {
          return callback(err, null);
        }

        // Setelah pesanan berhasil dibuat, kurangi stok otomatis
        menuModel.kurangiStokMenu(
          id_menu,
          jumlah,
          (stokErr, stokUpdateResult) => {
            if (stokErr) {
              console.error("Warning: Gagal mengurangi stok menu:", stokErr);
              // Meskipun gagal update stok, pesanan tetap berhasil dibuat
            }

            // Return hasil pesanan dengan info stok
            callback(null, {
              pesanan: result.rows[0],
              stok_info: stokUpdateResult || {
                message: "Stok tidak perlu dikurangi (non-numeric)",
                updated: false,
              },
            });
          }
        );
      }
    );
  });
};

// Ambil semua pesanan (header) dengan agregasi detail dan pelanggan
const getAllPesanan = (callback) => {
  const query = `
    SELECT 
      p.*, 
      u.fullname as nama_kasir,
      u.username,
      pel.fullname as nama_pelanggan,
      pel.no_hp as no_hp_pelanggan,
  COALESCE(p.total_harga, SUM(dp.subtotal)) as total_harga,
      SUM(dp.jumlah) as total_item
    FROM pesanan p 
    LEFT JOIN users u ON p.id_user = u.id_user 
    LEFT JOIN pelanggan pel ON p.id_customer = pel.id_customer
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    GROUP BY p.id_pesanan, u.fullname, u.username, pel.fullname, pel.no_hp
    ORDER BY p.id_pesanan DESC
  `;

  db.query(query, callback);
};

// Ambil pesanan berdasarkan ID (header dengan agregasi)
const getPesananById = (id, callback) => {
  const query = `
    SELECT 
      p.*, 
      u.fullname as nama_kasir,
      u.username,
      pel.fullname as nama_pelanggan,
      pel.no_hp as no_hp_pelanggan,
      COALESCE(p.total_harga, SUM(dp.subtotal)) as total_harga,
      SUM(dp.jumlah) as total_item
    FROM pesanan p 
    LEFT JOIN users u ON p.id_user = u.id_user 
    LEFT JOIN pelanggan pel ON p.id_customer = pel.id_customer
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.id_pesanan = $1
    GROUP BY p.id_pesanan, u.fullname, pel.fullname, pel.no_hp
  `;

  db.query(query, [id], callback);
};

// Ambil pesanan berdasarkan user (agregasi)
const getPesananByUser = (id_user, callback) => {
  const query = `
    SELECT 
      p.*, 
      u.fullname as nama_kasir,
      u.username,
      pel.fullname as nama_pelanggan,
      pel.no_hp as no_hp_pelanggan,
      COALESCE(p.total_harga, SUM(dp.subtotal)) as total_harga,
      SUM(dp.jumlah) as total_item
    FROM pesanan p 
    LEFT JOIN users u ON p.id_user = u.id_user 
    LEFT JOIN pelanggan pel ON p.id_customer = pel.id_customer
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.id_user = $1 
    GROUP BY p.id_pesanan, u.fullname, u.username, pel.fullname, pel.no_hp
    ORDER BY p.id_pesanan DESC
  `;

  db.query(query, [id_user], callback);
};

// Ambil pesanan berdasarkan status pembayaran (agregasi)
const getPesananByStatusPembayaran = (status_pembayaran, callback) => {
  const query = `
    SELECT 
      p.*, 
      u.fullname as nama_kasir,
      u.username,
      pel.fullname as nama_pelanggan,
      pel.no_hp as no_hp_pelanggan,
      COALESCE(p.total_harga, SUM(dp.subtotal)) as total_harga,
      SUM(dp.jumlah) as total_item
    FROM pesanan p 
    LEFT JOIN users u ON p.id_user = u.id_user 
    LEFT JOIN pelanggan pel ON p.id_customer = pel.id_customer
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.status_pembayaran = $1 
    GROUP BY p.id_pesanan, u.fullname, u.username, pel.fullname, pel.no_hp
    ORDER BY p.id_pesanan DESC
  `;

  db.query(query, [status_pembayaran], callback);
};

// Update pesanan
const updatePesanan = (id, pesananData, callback) => {
  const { id_user, id_menu, jumlah, catatan, status_pembayaran } = pesananData;
  const query = `
    UPDATE pesanan 
    SET id_user = $1, id_menu = $2, jumlah = $3, catatan = $4, status_pembayaran = $5
    WHERE id_pesanan = $6 
    RETURNING *
  `;
  db.query(
    query,
    [id_user, id_menu, jumlah, catatan, status_pembayaran, id],
    callback
  );
};

// Update status pembayaran
const updateStatusPembayaran = (id, status_pembayaran, callback) => {
  const query = `
    UPDATE pesanan 
    SET status_pembayaran = $1 
    WHERE id_pesanan = $2 
    RETURNING *
  `;

  db.query(query, [status_pembayaran, id], callback);
};

// Hapus pesanan
const deletePesanan = (id, callback) => {
  const query = `DELETE FROM pesanan WHERE id_pesanan = $1 RETURNING *`;
  db.query(query, [id], callback);
};

// Cek apakah pesanan ada
const checkPesananExists = (id, callback) => {
  const query = `SELECT id_pesanan FROM pesanan WHERE id_pesanan = $1`;
  db.query(query, [id], callback);
};

// Statistik pesanan (berbasis detail)
const getPesananStats = (callback) => {
  const query = `
    SELECT 
      COUNT(DISTINCT p.id_pesanan) as total_pesanan,
      COUNT(DISTINCT CASE WHEN status_pembayaran = 'Belum Bayar' THEN p.id_pesanan END) as belum_bayar,
      COUNT(DISTINCT CASE WHEN status_pembayaran = 'Sudah Bayar' THEN p.id_pesanan END) as sudah_bayar,
  SUM(CASE WHEN status_pembayaran = 'Sudah Bayar' THEN dp.subtotal ELSE 0 END) as total_pendapatan,
      SUM(CASE WHEN status_pembayaran = 'Belum Bayar' THEN dp.subtotal ELSE 0 END) as total_piutang
    FROM pesanan p
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
  `;

  db.query(query, callback);
};

// Ambil detail pesanan lengkap dengan items (detail_pesanan)
const getPesananDetailById = (id_pesanan, callback) => {
  const headerSql = `
    SELECT p.*, 
      u.fullname as nama_kasir,
      pel.fullname as nama_pelanggan,
      pel.no_hp as no_hp_pelanggan,
      COALESCE(p.total_harga, SUM(dp.subtotal)) as total_harga,
      SUM(dp.jumlah) as total_item
    FROM pesanan p
    LEFT JOIN users u ON p.id_user = u.id_user
    LEFT JOIN pelanggan pel ON p.id_customer = pel.id_customer
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.id_pesanan = $1
    GROUP BY p.id_pesanan, u.fullname, pel.fullname, pel.no_hp
  `;

  const itemsSql = `
    SELECT dp.*, m.nama_menu, m.harga
    FROM detail_pesanan dp
    LEFT JOIN menu m ON dp.id_menu = m.id_menu
    WHERE dp.id_pesanan = $1
    ORDER BY dp.id_detail ASC
  `;

  db.query(headerSql, [id_pesanan], (err, headerRes) => {
    if (err) return callback(err);
    if (headerRes.rows.length === 0) return callback(null, null);
    const header = headerRes.rows[0];
    db.query(itemsSql, [id_pesanan], (err2, itemsRes) => {
      if (err2) return callback(err2);
      callback(null, { pesanan: header, items: itemsRes.rows });
    });
  });
};

module.exports = {
  createPesanan,
  createPesananMulti,
  getAllPesanan,
  getPesananById,
  getPesananByUser,
  getPesananByStatusPembayaran,
  updatePesanan,
  updateStatusPembayaran,
  deletePesanan,
  checkPesananExists,
  getPesananStats,
  getPesananDetailById,
};
