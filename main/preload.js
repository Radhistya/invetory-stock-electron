/* preload.js – disesuaikan agar nama API lebih jelas */
const {contextBridge, ipcRenderer} = require("electron")

contextBridge.exposeInMainWorld("api", {
 // === DASHBOARD ===
 getDashboard: () => ipcRenderer.invoke("dashboard:get"),
 getDashboardSummary: () => ipcRenderer.invoke("dashboard:get"),

 // === BARANG (stok) ===
 //  addBarang: (payload) => ipcRenderer.invoke("inventory:create", payload),
 addBarangMasuk: (payload) => ipcRenderer.invoke("inventory:masuk:create", payload),
 addBarangKeluar: (payload) => ipcRenderer.invoke("inventory:keluar:create", payload),

 listBarangMasuk: () => ipcRenderer.invoke("inventory:masuk:list"),
 listBarangKeluar: () => ipcRenderer.invoke("inventory:keluar:list"),
 listBarang: () => ipcRenderer.invoke("inventory:list"),

 // === KEUANGAN ===
 //  addTransaksiUang: (payload) => ipcRenderer.invoke("finance:create", payload),
 // === Keuangan (dipisah jalur) ===
 addUangMasuk: (payload) => ipcRenderer.invoke("finance:masuk:create", payload),
 addUangKeluar: (payload) => ipcRenderer.invoke("finance:keluar:create", payload),

 listUangMasuk: () => ipcRenderer.invoke("finance:masuk:list"),
 listUangKeluar: () => ipcRenderer.invoke("finance:keluar:list"),
 listTransaksiUang: () => ipcRenderer.invoke("finance:list"),

 // === EVENT real-time update (misal setelah insert data) ===
 onDataUpdated: (callback) => {
  const listener = (_, data) => callback(data)
  ipcRenderer.on("event:stock-updated", listener)
  return () => ipcRenderer.removeListener("event:stock-updated", listener)
 }
})
