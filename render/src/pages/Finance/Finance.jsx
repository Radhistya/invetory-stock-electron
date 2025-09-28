import React, {useEffect, useState} from "react"
import {formatDate, formatRupiah} from "../../utils/format"
import "./Finance.css"

export default function Finance() {
 const [records, setRecords] = useState([])
 const [page, setPage] = useState(1)
 const limit = 10

 const [form, setForm] = useState({
  tipe: "MASUK",
  jenis: "",
  nominal: 0,
  tanggal: ""
 })

 async function load(p = 1) {
  try {
   // kalau backend belum support pagination, ambil semua lalu slice
   const res = await window.api.listTransaksiUang()
   setRecords(res.slice((p - 1) * limit, p * limit))
   setPage(p)
  } catch (e) {
   console.error("listFinances failed", e)
   alert("Gagal mengambil data keuangan.")
  }
 }

 async function save(e) {
  e.preventDefault()
  try {
   if (form.tipe === "MASUK") {
    await window.api.addUangMasuk(form)
   } else {
    await window.api.addUangKeluar(form)
   }
   alert("Data keuangan tersimpan")
   setForm({...form, jenis: "", nominal: 0, tanggal: ""})
   load(1)
  } catch (e) {
   console.error("createFinanceEntry failed", e)
   alert("Gagal menyimpan data keuangan.")
  }
 }

 useEffect(() => {
  load(1)
 }, [])

 return (
  <div className="finance-page">
   <h1 className="page-title">Pencatatan Pemasukan & Pengeluaran</h1>

   {/* FORM */}
   <div className="form-container">
    <form onSubmit={save} className="form">
     <Field label="Tipe">
      <select value={form.tipe} onChange={(e) => setForm({...form, tipe: e.target.value})}>
       <option value="MASUK">Pemasukan</option>
       <option value="KELUAR">Pengeluaran</option>
      </select>
     </Field>

     <Field label="Jenis">
      <input
       type="text"
       value={form.jenis}
       onChange={(e) => setForm({...form, jenis: e.target.value})}
       placeholder="contoh: Penjualan, Operasional..."
       required
      />
     </Field>

     <Field label="Nominal">
      <input
       type="number"
       value={form.nominal}
       onChange={(e) => setForm({...form, nominal: Number(e.target.value)})}
       placeholder="contoh: 10000"
       required
      />
     </Field>

     <Field label="Tanggal">
      <input type="date" value={form.tanggal} onChange={(e) => setForm({...form, tanggal: e.target.value})} required />
     </Field>

     <button type="submit" className="btn-save">
      Simpan
     </button>
    </form>
   </div>

   {/* TABLE */}
   <h3 className="section-title">Daftar Transaksi</h3>
   <div className="table-container">
    <table className="finance-table">
     <thead>
      <tr>
       <th>Tipe</th>
       <th>Jenis</th>
       <th>Nominal</th>
       <th>Tanggal</th>
      </tr>
     </thead>
     <tbody>
      {records.length === 0 && (
       <tr>
        <td colSpan="4" style={{textAlign: "center", padding: 16}}>
         Tidak ada data
        </td>
       </tr>
      )}
      {records.map((r, idx) => {
       const tipeUpper = String(r.tipe || "").toUpperCase()
       const label = tipeUpper === "MASUK" ? "Pemasukan" : "Pengeluaran"
       const color = tipeUpper === "MASUK" ? "#0a7a3a" : "#c82333"
       return (
        <tr key={idx}>
         <td style={{color}}>{label}</td>
         <td>{r.jenis}</td>
         <td>{formatRupiah(r.nominal)}</td>
         <td>{formatDate(r.tanggal)}</td>
        </tr>
       )
      })}
     </tbody>
    </table>
   </div>

   {/* PAGINATION */}
   <div className="pagination">
    <button onClick={() => load(page - 1)} disabled={page === 1}>
     ⬅ Prev
    </button>
    <span>Halaman {page}</span>
    <button onClick={() => load(page + 1)} disabled={records.length < limit}>
     Next ➡
    </button>
   </div>
  </div>
 )
}

function Field({label, children}) {
 return (
  <label className="field">
   <span>{label}</span>
   {children}
  </label>
 )
}
