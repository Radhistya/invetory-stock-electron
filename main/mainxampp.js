/* main.js - Electron main process (JS, CommonJS) */
const {app, BrowserWindow, ipcMain} = require("electron")
const path = require("path")
const {exec} = require("child_process")
const net = require("net")

// DB pool
const {pool} = require("./db/connection")

// IPC handlers
require("./ipc/handlers") // registers ipcMain handles

// const isDev = process.env.NODE_ENV === "development" || process.argv.includes("--dev")
const isDev = !app.isPackaged

function startMySQLService() {
 return new Promise((resolve) => {
  if (process.platform !== "win32") return resolve(false) // hanya untuk Windows

  // 1️⃣ cek status service MySQL80
  exec("sc query MySQL80", (err, stdout) => {
   if (err) {
    console.warn("startMySQLService: tidak bisa cek service:", err.message)
    return resolve(false)
   }

   // 2️⃣ kalau sudah RUNNING, tidak perlu start lagi
   if (stdout.includes("RUNNING")) {
    console.log("startMySQLService: MySQL80 sudah berjalan, skip start.")
    return resolve(true)
   }

   // 3️⃣ kalau belum RUNNING → coba start
   exec("net start MySQL80", (err2, stdout2, stderr2) => {
    if (err2) {
     console.warn("startMySQLService warning:", stderr2 || err2.message)
     return resolve(false)
    }
    console.log("startMySQLService: Service MySQL80 berhasil dijalankan.")
    resolve(true)
   })
  })
 })
}

function waitForPort(port = 3306, host = "127.0.0.1", timeout = 30000) {
 return new Promise((resolve, reject) => {
  const start = Date.now()
  ;(function tryConnect() {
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

app.whenReady().then(async () => {
 // 1) Try to start MySQL service (best effort)
 try {
  await startMySQLService()
 } catch (e) {
  console.warn("Could not auto-start MySQL service:", e.message)
 }

 // 2) Wait for port 3306 so DB is reachable (timeout 30s)
 try {
  await waitForPort(3306, "127.0.0.1", 30000)
  console.log("MySQL port is open")
 } catch (e) {
  console.warn("MySQL port not open:", e.message)
  // continue anyway — handlers will fail if DB unreachable
 }

 createWindow()

 app.on("activate", function () {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
 })
})

app.on("window-all-closed", function () {
 if (process.platform !== "darwin") app.quit()
})
