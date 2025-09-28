// /* db/connection.js */
// const mysql = require("mysql2/promise")

// // adjust these values to your environment or move to .env
// // const DB_HOST = process.env.DB_HOST || "127.0.0.1"
// // const DB_PORT = process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306
// // const DB_USER = process.env.DB_USER || "root"
// // const DB_PASSWORD = process.env.DB_PASSWORD || "" // if XAMPP default blank
// // const DB_NAME = process.env.DB_NAME || "inventory_grosir"

// // const pool = mysql.createPool({
// //  host: DB_HOST,
// //  port: DB_PORT,
// //  user: DB_USER,
// //  password: DB_PASSWORD,
// //  database: DB_NAME,
// //  waitForConnections: true,
// //  connectionLimit: 10,
// //  queueLimit: 0
// // })

// const pool = mysql.createPool({
//  host: "127.0.0.1", // atau 'localhost'
//  //  port: 3307,
//  user: "root", // default user XAMPP
//  password: "", // kosong kalau Anda tidak set password
//  database: "invetory_grosir", // sesuai nama database di phpMyAdmin
//  waitForConnections: true,
//  connectionLimit: 10
// })

// module.exports = {pool}

/* db/connection.js */
// const mysql = require("mysql2/promise")
// const fs = require("fs")
// const path = require("path")

// const pool = mysql.createPool({
//  host: "127.0.0.1",
//  user: "root",
//  password: "",
//  database: "invetory_grosir",
//  multipleStatements: true, // <— penting
//  waitForConnections: true,
//  connectionLimit: 10
// })

// // ---- fungsi cek & import DB ----
// async function ensureDatabase() {
//  const conn = await mysql.createConnection({
//   host: "127.0.0.1",
//   user: "root",
//   password: ""
//  })
//  const [rows] = await conn.query("SHOW DATABASES LIKE 'invetory_grosir'")
//  if (rows.length === 0) {
//   console.log("Database belum ada → import invetory_grosir.sql")
//   const dump = fs.readFileSync(path.join(__dirname, "../../invetory_grosir.sql"), "utf8")
//   await conn.query(dump)
//   console.log("Import selesai")
//  } else {
//   console.log("Database invetory_grosir sudah ada")
//  }
//  await conn.end()

//  // setelah pasti ada, arahkan pool ke DB tsb
//  await pool.query("USE invetory_grosir")
// }

// module.exports = {pool, ensureDatabase}

// main/db/connection.js
const mysql = require("mysql2/promise")

const pool = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "invetory_grosir", // arahkan langsung
    waitForConnections: true,
    connectionLimit: 10
})

async function databaseExists() {
    const conn = await mysql.createConnection({
        host: "127.0.0.1",
        user: "root",
        password: ""
    })
    const [rows] = await conn.query("SHOW DATABASES LIKE 'invetory_grosir'")
    await conn.end()
    return rows.length > 0
}

module.exports = { pool, databaseExists }
