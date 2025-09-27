// laporanModel.js
const db = require("../config/db");

// Rekap pesanan mingguan
const getRekapMingguan = (startDate, endDate, callback) => {
  const query = `
    SELECT 
      DATE_TRUNC('week', p.created_at) as minggu,
      TO_CHAR(DATE_TRUNC('week', p.created_at), 'YYYY-MM-DD') as tanggal_mulai,
      TO_CHAR(DATE_TRUNC('week', p.created_at) + INTERVAL '6 days', 'YYYY-MM-DD') as tanggal_akhir,
      COUNT(DISTINCT p.id_pesanan) as total_pesanan,
  /* Kolom status operasional dihapus, set angka 0 agar kompatibel dengan frontend lama jika masih membaca field ini */
  0 as pending,
  0 as diproses,
  0 as selesai,
  0 as dibatalkan,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN p.id_pesanan END) as belum_bayar,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN p.id_pesanan END) as sudah_bayar,
  SUM(dp.subtotal) as total_omzet,
  SUM(CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN dp.subtotal ELSE 0 END) as total_pendapatan,
  SUM(CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN dp.subtotal ELSE 0 END) as total_piutang,
  SUM(dp.subtotal) / NULLIF(COUNT(DISTINCT p.id_pesanan), 0) as rata_rata_order
    FROM pesanan p 
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.created_at >= $1 AND p.created_at <= $2
    GROUP BY DATE_TRUNC('week', p.created_at)
    ORDER BY minggu DESC
  `;

  db.query(query, [startDate, endDate], callback);
};

// Rekap pesanan bulanan
const getRekapBulanan = (startDate, endDate, callback) => {
  const query = `
    SELECT 
      DATE_TRUNC('month', p.created_at) as bulan,
      TO_CHAR(DATE_TRUNC('month', p.created_at), 'YYYY-MM') as periode,
      TO_CHAR(DATE_TRUNC('month', p.created_at), 'Month YYYY') as nama_bulan,
      COUNT(DISTINCT p.id_pesanan) as total_pesanan,
  0 as pending,
  0 as diproses,
  0 as selesai,
  0 as dibatalkan,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN p.id_pesanan END) as belum_bayar,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN p.id_pesanan END) as sudah_bayar,
  SUM(dp.subtotal) as total_omzet,
  SUM(CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN dp.subtotal ELSE 0 END) as total_pendapatan,
  SUM(CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN dp.subtotal ELSE 0 END) as total_piutang,
  SUM(dp.subtotal) / NULLIF(COUNT(DISTINCT p.id_pesanan), 0) as rata_rata_order
    FROM pesanan p 
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.created_at >= $1 AND p.created_at <= $2
    GROUP BY DATE_TRUNC('month', p.created_at)
    ORDER BY bulan DESC
  `;

  db.query(query, [startDate, endDate], callback);
};

// Rekap pesanan harian (untuk analisis detail)
const getRekapHarian = (startDate, endDate, callback) => {
  const query = `
    SELECT 
      DATE(p.created_at) as tanggal,
      TO_CHAR(p.created_at, 'Day, DD Month YYYY') as nama_hari,
      COUNT(DISTINCT p.id_pesanan) as total_pesanan,
  0 as pending,
  0 as diproses,
  0 as selesai,
  0 as dibatalkan,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN p.id_pesanan END) as belum_bayar,
      COUNT(DISTINCT CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN p.id_pesanan END) as sudah_bayar,
  SUM(dp.subtotal) as total_omzet,
  SUM(CASE WHEN p.status_pembayaran = 'Sudah Bayar' THEN dp.subtotal ELSE 0 END) as total_pendapatan,
  SUM(CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN dp.subtotal ELSE 0 END) as total_piutang,
  SUM(dp.subtotal) / NULLIF(COUNT(DISTINCT p.id_pesanan), 0) as rata_rata_order
    FROM pesanan p 
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    WHERE p.created_at >= $1 AND p.created_at <= $2
    GROUP BY DATE(p.created_at)
    ORDER BY tanggal DESC
  `;

  db.query(query, [startDate, endDate], callback);
};

// Top menu mingguan/bulanan
const getTopMenu = (startDate, endDate, callback, limit = 10) => {
  const query = `
    SELECT 
      m.id_menu,
      m.nama_menu,
      k.nama_kategori,
      m.harga,
      COUNT(DISTINCT p.id_pesanan) as total_dipesan,
      SUM(dp.jumlah) as total_porsi,
      SUM(dp.subtotal) as total_penjualan,
      AVG(dp.jumlah) as rata_rata_porsi_per_order
    FROM pesanan p 
    LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
    LEFT JOIN menu m ON dp.id_menu = m.id_menu
    LEFT JOIN kategori k ON m.id_kategori = k.id_kategori
    WHERE p.created_at >= $1 AND p.created_at <= $2 
  /* Status operasional sudah dihapus; filter dibatalkan dihilangkan */
    GROUP BY m.id_menu, m.nama_menu, k.nama_kategori, m.harga
    ORDER BY total_dipesan DESC, total_penjualan DESC
    LIMIT $3
  `;

  db.query(query, [startDate, endDate, limit], callback);
};

// Analisis customer (yang paling sering order)
const getTopCustomer = (startDate, endDate, callback, limit = 10) => {
  const query = `
    WITH base AS (
      SELECT 
        p.id_pesanan,
        p.id_customer,
        COALESCE(p.total_harga, SUM(dp.subtotal)) AS order_total,
        p.status_pembayaran
      FROM pesanan p
      LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
      WHERE p.created_at >= $1 AND p.created_at <= $2
      GROUP BY p.id_pesanan, p.id_customer, p.total_harga, p.status_pembayaran
    )
    SELECT 
      pel.id_customer,
      pel.fullname as nama_customer,
      pel.no_hp,
      COUNT(DISTINCT b.id_pesanan) as total_pesanan,
      SUM(b.order_total) as total_spending,
      (SUM(b.order_total) / NULLIF(COUNT(DISTINCT b.id_pesanan),0)) as rata_rata_per_order,
      COUNT(DISTINCT CASE WHEN b.status_pembayaran = 'Sudah Bayar' THEN b.id_pesanan END) as pesanan_lunas,
      COUNT(DISTINCT CASE WHEN b.status_pembayaran = 'Belum Bayar' THEN b.id_pesanan END) as pesanan_belum_bayar
    FROM base b
    LEFT JOIN pelanggan pel ON b.id_customer = pel.id_customer
    GROUP BY pel.id_customer, pel.fullname, pel.no_hp
    ORDER BY total_pesanan DESC, total_spending DESC
    LIMIT $3
  `;

  db.query(query, [startDate, endDate, limit], callback);
};

// Laporan per kategori menu
const getRekapKategori = (startDate, endDate, callback) => {
  const query = `
    WITH base AS (
      SELECT 
        p.id_pesanan,
        COALESCE(p.id_customer, p.id_user) AS actor_id,
        k.id_kategori,
        k.nama_kategori,
        SUM(dp.subtotal) AS order_kategori_total,
        SUM(dp.jumlah) AS order_kategori_porsi
      FROM pesanan p
      LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
      LEFT JOIN menu m ON dp.id_menu = m.id_menu
      LEFT JOIN kategori k ON m.id_kategori = k.id_kategori
      WHERE p.created_at >= $1 AND p.created_at <= $2
      GROUP BY p.id_pesanan, actor_id, k.id_kategori, k.nama_kategori
    ), agg AS (
      SELECT 
        nama_kategori,
        COUNT(DISTINCT id_pesanan) AS total_pesanan,
        SUM(order_kategori_porsi) AS total_porsi,
        SUM(order_kategori_total) AS total_penjualan,
        (SUM(order_kategori_total) / NULLIF(COUNT(DISTINCT id_pesanan),0)) AS rata_rata_per_order,
        COUNT(DISTINCT actor_id) AS unique_customers
      FROM base
      GROUP BY nama_kategori
    ), total AS (
      SELECT SUM(total_pesanan) AS grand_total FROM agg
    )
    SELECT 
      a.nama_kategori,
      a.total_pesanan,
      a.total_porsi,
      a.total_penjualan,
      a.rata_rata_per_order,
      a.unique_customers,
      ROUND(a.total_pesanan * 100.0 / NULLIF(t.grand_total,0), 2) AS persentase_dari_total
    FROM agg a CROSS JOIN total t
    ORDER BY a.total_penjualan DESC
  `;

  db.query(query, [startDate, endDate], callback);
};

// Summary dashboard (overview singkat)
const getDashboardSummary = (callback) => {
  const query = `
  SELECT 
      -- Hari ini
    COUNT(DISTINCT CASE WHEN DATE(p.created_at) = CURRENT_DATE THEN p.id_pesanan END) as pesanan_hari_ini,
    SUM(CASE WHEN DATE(p.created_at) = CURRENT_DATE AND p.status_pembayaran = 'Sudah Bayar' 
      THEN dp.subtotal ELSE 0 END) as pendapatan_hari_ini,
      
      -- Minggu ini
    COUNT(DISTINCT CASE WHEN p.created_at >= DATE_TRUNC('week', CURRENT_DATE) THEN p.id_pesanan END) as pesanan_minggu_ini,
    SUM(CASE WHEN p.created_at >= DATE_TRUNC('week', CURRENT_DATE) AND p.status_pembayaran = 'Sudah Bayar' 
      THEN dp.subtotal ELSE 0 END) as pendapatan_minggu_ini,
      
      -- Bulan ini
    COUNT(DISTINCT CASE WHEN p.created_at >= DATE_TRUNC('month', CURRENT_DATE) THEN p.id_pesanan END) as pesanan_bulan_ini,
    SUM(CASE WHEN p.created_at >= DATE_TRUNC('month', CURRENT_DATE) AND p.status_pembayaran = 'Sudah Bayar' 
      THEN dp.subtotal ELSE 0 END) as pendapatan_bulan_ini,
      
      -- Status pesanan hari ini
  0 as pending_hari_ini,
  0 as diproses_hari_ini,
      
      -- Piutang
    SUM(CASE WHEN p.status_pembayaran = 'Belum Bayar' THEN dp.subtotal ELSE 0 END) as total_piutang
      
  FROM pesanan p 
  LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
  `;

  db.query(query, callback);
};

module.exports = {
  getRekapMingguan,
  getRekapBulanan,
  getRekapHarian,
  getTopMenu,
  getTopCustomer,
  getRekapKategori,
  getDashboardSummary,
};
