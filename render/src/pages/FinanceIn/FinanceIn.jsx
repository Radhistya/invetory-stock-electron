import React, {useEffect, useState} from "react"
import {formatDate, formatRupiah} from "../../utils/format"
import {exportTodayToExcel} from "../../utils/exportExcel"
import "./FinanceIn.css"

export default function FinanceIn() {
 const [rows, setRows] = useState([])
 const [page, setPage] = useState(1)
 const [search, setSearch] = useState("")
 const limit = 20

 async function load() {
  try {
   const res = await window.api.listUangMasuk()
   setRows(res)
  } catch (e) {
   console.error("getFinanceIn failed", e)
   alert("Gagal mengambil data pemasukan. Pastikan MySQL berjalan.")
  }
 }

 useEffect(() => {
  load()
 }, [])

 // Filter by search
 const filtered = rows.filter(
  (row) =>
   row.jenis.toLowerCase().includes(search.toLowerCase()) ||
   String(row.nominal).includes(search) ||
   formatDate(row.tanggal).toLowerCase().includes(search.toLowerCase())
 )

 // Pagination
 const start = (page - 1) * limit
 const paginated = filtered.slice(start, start + limit)
 const totalPages = Math.ceil(filtered.length / limit)

 return (
  <div className="finance-in-page">
   <h1 className="finance-in-title">Pemasukan</h1>

   {/* Actions */}
   <div className="finance-in-actions">
    <input
     type="text"
     placeholder="Cari pemasukan..."
     value={search}
     onChange={(e) => {
      setSearch(e.target.value)
      setPage(1)
     }}
    />
    <button onClick={() => exportTodayToExcel(window.api.listUangMasuk, "finance_in")}>Export Hari Ini</button>
   </div>

   {/* Table */}
   <div className="finance-in-table-container">
    <table className="finance-in-table">
     <thead>
      <tr>
       <th>No</th>
       <th>Jenis</th>
       <th>Nominal</th>
       <th>Tanggal</th>
      </tr>
     </thead>
     <tbody>
      {paginated.length === 0 && (
       <tr>
        <td colSpan="4" style={{textAlign: "center", padding: 12}}>
         Tidak ada data
        </td>
       </tr>
      )}
      {paginated.map((row, i) => (
       <tr key={i}>
        <td>{start + i + 1}</td>
        <td>{row.jenis}</td>
        <td>{formatRupiah(row.nominal)}</td>
        <td>{formatDate(row.tanggal)}</td>
       </tr>
      ))}
     </tbody>
    </table>
   </div>

   {/* Pagination */}
   <div className="finance-in-pagination">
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
