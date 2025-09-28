const {pool} = require("./connection")

;(async () => {
 try {
  const [rows] = await pool.query("SHOW TABLES")
  console.log("Koneksi OK, tabel:", rows)
  process.exit(0)
 } catch (e) {
  console.error("Koneksi gagal:", e)
  process.exit(1)
 }
})()
