/* main/main.js */
const { app, BrowserWindow } = require("electron")
const path = require("path")
const { exec, spawn } = require("child_process")
const net = require("net")

const { pool, databaseExists } = require("./db/connection")
require("./ipc/handlers")

const isDev = !app.isPackaged

// ── 1. Tunggu port MySQL siap ────────────────────────────────
function waitForPort(port = 3306, host = "127.0.0.1", timeout = 30000) {
    return new Promise((resolve, reject) => {
        const start = Date.now()
            ; (function tryConnect() {
                const socket = net.connect(port, host)
                socket.setTimeout(2000)
                socket.on("connect", () => {
                    socket.destroy()
                    resolve(true)
                })
                socket.on("error", () => {
                    socket.destroy()
                    if (Date.now() - start > timeout) return reject(new Error("Timeout waiting for port"))
                    setTimeout(tryConnect, 800)
                })
                socket.on("timeout", () => {
                    socket.destroy()
                    if (Date.now() - start > timeout) return reject(new Error("Timeout waiting for port"))
                    setTimeout(tryConnect, 800)
                })
            })()
    })
}

// ── 2. Start MySQL service atau mysqld portable ──────────────
// async function startMySQL() {
//  if (process.platform !== "win32") return false

//  return new Promise((resolve) => {
//   exec("sc query MySQL80", (err, stdout) => {
//    if (!err && stdout.includes("RUNNING")) {
//     console.log("MySQL80 service sudah jalan")
//     return resolve(true)
//    }
//    // jalankan XAMPP portable
//    const mysqldPath = path.resolve(__dirname, "../xampp-portable/mysql/bin/mysqld.exe")
//    console.log("Menjalankan MySQL portable:", mysqldPath)
//    spawn(mysqldPath, ["--console"], {detached: true, stdio: "ignore"}).unref()
//    resolve(true)
//   })
//  })
// }
let mysqlProcess = null // <-- simpan proses mysqld di sini

// Start MySQL portable dan simpan process
async function startMySQL() {
    if (process.platform !== "win32") return false

    return new Promise((resolve) => {
        exec("sc query MySQL80", (err, stdout) => {
            if (!err && stdout.includes("RUNNING")) {
                console.log("MySQL80 service sudah jalan")
                return resolve(true)
            }
            const mysqldPath = path.resolve(__dirname, "../xampp-portable/mysql/bin/mysqld.exe")
            console.log("Menjalankan MySQL portable:", mysqldPath)

            // simpan process di variabel global
            mysqlProcess = spawn(mysqldPath, ["--console"], { stdio: "ignore" })
            resolve(true)
        })
    })
}

// ── 3. Import SQL via CLI jika DB belum ada ──────────────────
async function importDatabaseIfNeeded() {
    const exists = await databaseExists()
    if (exists) {
        console.log("Database invetory_grosir sudah ada")
        return
    }
    console.log("Database belum ada → membuat & import via CLI")

    const mysqlExe = path.resolve(__dirname, "../xampp-portable/mysql/bin/mysql.exe")
    const dumpFile = path.resolve(__dirname, "../invetory_grosir.sql")

    return new Promise((resolve, reject) => {
        // 1. buat database
        exec(`"${mysqlExe}" -u root -e "CREATE DATABASE IF NOT EXISTS invetory_grosir"`, (err) => {
            if (err) return reject(err)

            // 2. import file ke database yang baru dibuat (-D = pilih database)
            exec(`"${mysqlExe}" -u root -D invetory_grosir < "${dumpFile}"`, (err2, stdout, stderr) => {
                if (err2) {
                    console.error("Gagal import SQL:", stderr || err2)
                    return reject(err2)
                }
                console.log("Import SQL selesai")
                resolve()
            })
        })
    })
}

// ── 4. Buat jendela Electron ─────────────────────────────────
async function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        title: "Management Stock Barang",
        icon: path.join(__dirname, "assets", "logo.png"),
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false
        }
    })

    if (isDev) {
        await win.loadURL("http://localhost:5173")
        win.webContents.openDevTools()
    } else {
        win.loadFile(path.join(__dirname, "../render/dist/index.html"))
    }
}

// ── 5. Siklus aplikasi ──────────────────────────────────────
app.whenReady().then(async () => {
    try {
        await startMySQL()
        await waitForPort(3307, "127.0.0.1", 30000)
        console.log("MySQL port ready")

        await importDatabaseIfNeeded() // <— auto-create & import SQL
        console.log("Database siap dipakai")
    } catch (e) {
        console.warn("MySQL start/ensure error:", e.message)
    }

    createWindow()

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

// app.on("window-all-closed", () => {
//  if (process.platform !== "darwin") app.quit()
// })
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        // matikan mysql portable jika kita yang menyalakan
        if (mysqlProcess && !mysqlProcess.killed) {
            console.log("Menutup MySQL portable …")
            mysqlProcess.kill("SIGTERM") // kirim sinyal stop
        }
        app.quit()
    }
})
