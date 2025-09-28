import * as XLSX from "xlsx"
import {saveAs} from "file-saver"
import {formatDate} from "./format"

export async function exportTodayToExcel(apiFunc, baseName = "export") {
 try {
  const allRecords = await apiFunc()
  const todaysRecords = allRecords.filter((r) => isToday(r.tanggal))

  if (todaysRecords.length === 0) {
   alert("Tidak ada data untuk hari ini")
   return
  }

  const ws = XLSX.utils.json_to_sheet(
   todaysRecords.map((r) => ({
    Tipe: r.tipe === "MASUK" ? "Pemasukan" : "Pengeluaran",
    Jenis: r.jenis || r.nama_barang || "-",
    Nominal: r.nominal || r.harga || 0,
    Tanggal: formatDate(r.tanggal),
    Jumlah: r.jumlah || "-"
   }))
  )

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Hari Ini")
  const buf = XLSX.write(wb, {bookType: "xlsx", type: "array"})

  // 🔹 nama file dinamis: baseName_YYYY-MM-DD.xlsx
  const today = new Date()
  const dateStr = today.toISOString().split("T")[0] // YYYY-MM-DD
  const filename = `${baseName}_${dateStr}.xlsx`

  saveAs(new Blob([buf], {type: "application/octet-stream"}), filename)
 } catch (err) {
  console.error("Export gagal:", err)
  alert("Export Excel gagal, coba lagi.")
 }
}

function isToday(dateStr) {
 const d = new Date(dateStr)
 const today = new Date()
 return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate()
}
