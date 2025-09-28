/* ipc/handlers.js - disesuaikan dengan DB invetory_grosir */
const {ipcMain, BrowserWindow} = require("electron")
const {pool} = require("../db/connection")

function broadcast(channel, data) {
 BrowserWindow.getAllWindows().forEach((win) => {
  win.webContents.send(channel, data)
 })
}

// Dashboard: jumlah hari ini + total uang masuk/keluar
ipcMain.handle("dashboard:get", async () => {
 const conn = await pool.getConnection()
 try {
  // Hari ini
  const [barangMasukRows] = await conn.query(`SELECT COUNT(*) as cnt FROM barang_masuk WHERE tanggal = CURDATE()`)
  const [barangKeluarRows] = await conn.query(`SELECT COUNT(*) as cnt FROM barang_keluar WHERE tanggal = CURDATE()`)
  const [uangMasukRows] = await conn.query(
   `SELECT IFNULL(SUM(nominal),0) as total FROM uang_masuk WHERE tanggal = CURDATE()`
  )
  const [uangKeluarRows] = await conn.query(
   `SELECT IFNULL(SUM(nominal),0) as total FROM uang_keluar WHERE tanggal = CURDATE()`
  )

  // pemasukan & pengeluaran
  const [pemasukan30] = await conn.query(`
        SELECT tanggal as date, IFNULL(SUM(nominal),0) as total
        FROM uang_masuk
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [pemasukan7] = await conn.query(`
        SELECT tanggal as date, IFNULL(SUM(nominal),0) as total
        FROM uang_masuk
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [pengeluaran30] = await conn.query(`
        SELECT tanggal as date, IFNULL(SUM(nominal),0) as total
        FROM uang_keluar
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [pengeluaran7] = await conn.query(`
        SELECT tanggal as date, IFNULL(SUM(nominal),0) as total
        FROM uang_keluar
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  // barang masuk & keluar
  const [barangMasuk30] = await conn.query(`
        SELECT tanggal as date, SUM(jumlah) as total
        FROM barang_masuk
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [barangMasuk7] = await conn.query(`
        SELECT tanggal as date, SUM(jumlah) as total
        FROM barang_masuk
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [barangKeluar30] = await conn.query(`
        SELECT tanggal as date, SUM(jumlah) as total
        FROM barang_keluar
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  const [barangKeluar7] = await conn.query(`
        SELECT tanggal as date, SUM(jumlah) as total
        FROM barang_keluar
        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY tanggal
        ORDER BY tanggal
      `)

  return {
   // hari ini (single row)
   barangMasukToday: barangMasukRows[0]?.cnt || 0,
   barangKeluarToday: barangKeluarRows[0]?.cnt || 0,
   uangMasukToday: uangMasukRows[0]?.total || 0,
   uangKeluarToday: uangKeluarRows[0]?.total || 0,

   // arrays untuk chart
   pemasukan30,
   pemasukan7,
   pengeluaran30,
   pengeluaran7,
   barangMasuk30,
   barangMasuk7,
   barangKeluar30,
   barangKeluar7
  }
 } finally {
  conn.release()
 }
})
  
// ipcMain.handle("dashboard:get", async () => {
//  const conn = await pool.getConnection()

//  try {
//   const [barangMasuk] = await conn.query(`SELECT COUNT(*) as cnt FROM barang_masuk WHERE tanggal = CURDATE()`)
//   const [barangKeluar] = await conn.query(`SELECT COUNT(*) as cnt FROM barang_keluar WHERE tanggal = CURDATE()`)
//   const [uangMasuk] = await conn.query(
//    `SELECT IFNULL(SUM(nominal),0) as total FROM uang_masuk WHERE tanggal = CURDATE()`
//   )
//   const [uangKeluar] = await conn.query(
//    `SELECT IFNULL(SUM(nominal),0) as total FROM uang_keluar WHERE tanggal = CURDATE()`
//   )

//   const [pemasukan30] = await conn.query(
//    `SELECT tanggal as date, IFNULL(SUM(nominal),0) as total
//        FROM uang_masuk
//        WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
//        GROUP BY tanggal
//        ORDER BY tanggal`
//   )

//   return {
//    barangMasukToday: barangMasuk[0].cnt,
//    barangKeluarToday: barangKeluar[0].cnt,
//    uangMasukToday: uangMasuk[0].total,
//    uangKeluarToday: uangKeluar[0].total,
//    pemasukan30
//   }
//  } finally {
//   conn.release()
//  }
// })

// === Pencatatan barang masuk / keluar ===
// ipcMain.handle("inventory:create", async (evt, payload) => {
//  // payload: { jenis, nama_barang, harga, no_nota, tanggal, tipe } tipe: 'masuk'|'keluar'
//  const conn = await pool.getConnection()
//  try {
//   let table = payload.tipe === "masuk" ? "barang_masuk" : "barang_keluar"
//   await conn.query(
//    `INSERT INTO ${table} (jenis, nama_barang, harga, no_nota, tanggal, jumlah)
//        VALUES (?,?,?,?,?)`,
//    [payload.jenis, payload.nama_barang, payload.harga, payload.no_nota, payload.tanggal]
//   )
//   broadcast("event:stock-updated", {})
//   return {ok: true}
//  } finally {
//   conn.release()
//  }
// })
/* ---------- INVENTORY (dipisah jalur) ---------- */

// === Create barang masuk ===
// === Create barang masuk ===
ipcMain.handle("inventory:masuk:create", async (evt, payload) => {
 const conn = await pool.getConnection()
 try {
  const [result] = await conn.query(
   `INSERT INTO barang_masuk (jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
   [
    payload.jenis || null,
    payload.nama_barang || null,
    payload.harga || 0,
    payload.no_nota || null,
    payload.tanggal || null,
    payload.jumlah != null ? payload.jumlah : 1,
    payload.merek || null
   ]
  )
  broadcast("event:stock-updated", {})
  return {ok: true, table: "barang_masuk", id: result.insertId}
 } finally {
  conn.release()
 }
})

// === Create barang keluar ===
ipcMain.handle("inventory:keluar:create", async (evt, payload) => {
 const conn = await pool.getConnection()
 try {
  // Pastikan barang_keluar juga punya kolom 'jenis' dan 'merek' di DB (sesuai SELECT di list)
  const [result] = await conn.query(
   `INSERT INTO barang_keluar (jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
   [
    payload.jenis || null,
    payload.nama_barang || null,
    payload.harga || 0,
    payload.no_nota || null,
    payload.tanggal || null,
    payload.jumlah != null ? payload.jumlah : 1,
    payload.merek || null
   ]
  )
  broadcast("event:stock-updated", {})
  return {ok: true, table: "barang_keluar", id: result.insertId}
 } finally {
  conn.release()
 }
})

// === List barang masuk ===
ipcMain.handle("inventory:masuk:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [rows] = await conn.query(
   `SELECT id, jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek, 'MASUK' as tipe
         FROM barang_masuk ORDER BY id DESC LIMIT 200`
  )
  return rows
 } finally {
  conn.release()
 }
})

// === List barang keluar ===
ipcMain.handle("inventory:keluar:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [rows] = await conn.query(
   `SELECT id, jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek, 'KELUAR' as tipe
         FROM barang_keluar ORDER BY id DESC LIMIT 200`
  )
  return rows
 } finally {
  conn.release()
 }
})

// === List gabungan ===
ipcMain.handle("inventory:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [masuk] = await conn.query(
   `SELECT id, jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek, 'MASUK' as tipe
         FROM barang_masuk ORDER BY id DESC LIMIT 200`
  )
  const [keluar] = await conn.query(
   `SELECT id, jenis, nama_barang, harga, no_nota, tanggal, jumlah, merek, 'KELUAR' as tipe
         FROM barang_keluar ORDER BY id DESC LIMIT 200`
  )
  return [...masuk, ...keluar].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
 } finally {
  conn.release()
 }
})

// ipcMain.handle("inventory:list", async () => {
//  const conn = await pool.getConnection()
//  try {
//   const [masuk] = await conn.query(`SELECT *,'masuk' as tipe FROM barang_masuk ORDER BY id DESC LIMIT 100`)
//   const [keluar] = await conn.query(`SELECT *,'keluar' as tipe FROM barang_keluar ORDER BY id DESC LIMIT 100`)
//   return [...masuk, ...keluar]
//  } finally {
//   conn.release()
//  }
// })

// // === Pencatatan uang masuk / keluar ===
// ipcMain.handle("finance:create", async (evt, payload) => {
//  // payload: { jenis, nominal, tanggal, tipe } tipe: 'masuk'|'keluar'
//  const conn = await pool.getConnection()
//  try {
//   let table = payload.tipe === "masuk" ? "uang_masuk" : "uang_keluar"
//   await conn.query(
//    `INSERT INTO ${table} (jenis, nominal, tanggal)
//        VALUES (?,?,?)`,
//    [payload.jenis, payload.nominal, payload.tanggal]
//   )
//   broadcast("event:stock-updated", {})
//   return {ok: true}
//  } finally {
//   conn.release()
//  }
// })

/* ---------- FINANCE (dipisah jalurnya) ---------- */

// === Create uang masuk ===
ipcMain.handle("finance:masuk:create", async (evt, payload) => {
 const conn = await pool.getConnection()
 try {
  const [result] = await conn.query(`INSERT INTO uang_masuk (jenis, nominal, tanggal) VALUES (?, ?, ?)`, [
   payload.jenis || null,
   payload.nominal || 0,
   payload.tanggal || null
  ])
  console.log("✅ Inserted into uang_masuk:", result.insertId)
  broadcast("event:stock-updated", {})
  return {ok: true, table: "uang_masuk", id: result.insertId}
 } finally {
  conn.release()
 }
})

// === Create uang keluar ===
ipcMain.handle("finance:keluar:create", async (evt, payload) => {
 const conn = await pool.getConnection()
 try {
  const [result] = await conn.query(`INSERT INTO uang_keluar (jenis, nominal, tanggal) VALUES (?, ?, ?)`, [
   payload.jenis || null,
   payload.nominal || 0,
   payload.tanggal || null
  ])
  console.log("✅ Inserted into uang_keluar:", result.insertId)
  broadcast("event:stock-updated", {})
  return {ok: true, table: "uang_keluar", id: result.insertId}
 } finally {
  conn.release()
 }
})

// === List uang masuk ===
ipcMain.handle("finance:masuk:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [rows] = await conn.query(
   `SELECT id, jenis, nominal, tanggal, 'MASUK' AS tipe 
           FROM uang_masuk ORDER BY tanggal DESC LIMIT 200`
  )
  return rows
 } finally {
  conn.release()
 }
})

// === List uang keluar ===
ipcMain.handle("finance:keluar:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [rows] = await conn.query(
   `SELECT id, jenis, nominal, tanggal, 'KELUAR' AS tipe 
           FROM uang_keluar ORDER BY tanggal DESC LIMIT 200`
  )
  return rows
 } finally {
  conn.release()
 }
})

// === List gabungan ===
ipcMain.handle("finance:list", async () => {
 const conn = await pool.getConnection()
 try {
  const [masuk] = await conn.query(
   `SELECT id, jenis, nominal, tanggal, 'MASUK' AS tipe 
           FROM uang_masuk ORDER BY tanggal DESC LIMIT 200`
  )
  const [keluar] = await conn.query(
   `SELECT id, jenis, nominal, tanggal, 'KELUAR' AS tipe 
           FROM uang_keluar ORDER BY tanggal DESC LIMIT 200`
  )
  return [...masuk, ...keluar].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
 } finally {
  conn.release()
 }
})

// ipcMain.handle("finance:list", async () => {
//  const conn = await pool.getConnection()
//  try {
//   const [masuk] = await conn.query(`SELECT *,'masuk' as tipe FROM uang_masuk ORDER BY id DESC LIMIT 100`)
//   const [keluar] = await conn.query(`SELECT *,'keluar' as tipe FROM uang_keluar ORDER BY id DESC LIMIT 100`)
//   return [...masuk, ...keluar]
//  } finally {
//   conn.release()
//  }
// })
