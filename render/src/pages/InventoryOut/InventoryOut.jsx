import React, {useEffect, useState} from "react"
import {formatDate} from "../../utils/format"
import {exportTodayToExcel} from "../../utils/exportExcel"
import "./InventoryOut.css"

export default function InventoryIn() {
 const [rows, setRows] = useState([])
 const [page, setPage] = useState(1)
 const [search, setSearch] = useState("")
 const limit = 20

 async function load() {
  try {
   const res = await window.api.listBarangKeluar()
   setRows(res)
  } catch (e) {
   console.error("getInventoryIn failed", e)
   alert("Gagal mengambil data barang masuk. Pastikan MySQL berjalan.")
  }
 }

 useEffect(() => {
  load()
 }, [])

 // filter by search
 const filtered = rows.filter(
  (row) =>
   row.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
   row.jenis.toLowerCase().includes(search.toLowerCase()) ||
   row.merek.toLowerCase().includes(search.toLowerCase()) ||
   row.no_nota.toLowerCase().includes(search.toLowerCase())
 )

 // pagination slice
 const start = (page - 1) * limit
 const paginated = filtered.slice(start, start + limit)
 const totalPages = Math.ceil(filtered.length / limit)

 return (
  <div className="inventory-page">
   <h1 className="page-title">Barang Masuk</h1>

   {/* Actions */}
   <div className="table-actions">
    <input
     type="text"
     placeholder="Cari barang..."
     value={search}
     onChange={(e) => {
      setSearch(e.target.value)
      setPage(1)
     }}
    />
    <button onClick={() => exportTodayToExcel(window.api.listBarangMasuk, "inventory_masuk")}>Export Hari Ini</button>
   </div>

   {/* Table */}
   <div className="table-container">
    <table className="data-table">
     <thead>
      <tr>
       <th>No</th>
       <th>Nama Barang</th>
       <th>Jenis</th>
       <th>Merek</th>
       <th>No Nota</th>
       <th>Jumlah</th>
       <th>Tanggal</th>
      </tr>
     </thead>
     <tbody>
      {paginated.length === 0 && (
       <tr>
        <td colSpan="7" style={{textAlign: "center", padding: 12}}>
         Tidak ada data
        </td>
       </tr>
      )}
      {paginated.map((row, i) => (
       <tr key={i}>
        <td>{start + i + 1}</td>
        <td>{row.nama_barang}</td>
        <td>{row.jenis}</td>
        <td>{row.merek}</td>
        <td>{row.no_nota}</td>
        <td>{row.jumlah}</td>
        <td>{formatDate(row.tanggal)}</td>
       </tr>
      ))}
     </tbody>
    </table>
   </div>

   {/* Pagination */}
   <div className="pagination">
    <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
     ⬅ Prev
    </button>
    <span>
     Halaman {page} dari {totalPages || 1}
    </span>
    <button
     onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
     disabled={page === totalPages || totalPages === 0}>
     Next ➡
    </button>
   </div>
  </div>
 )
}
