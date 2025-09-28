import React, {useEffect, useState} from "react"
import {formatDate, formatRupiah, formatRupiahInput} from "../../utils/format"
import "./Inventory.css"

export default function Inventory() {
 const [items, setItems] = useState([])
 const [page, setPage] = useState(1)
 const limit = 10

 const [form, setForm] = useState({
  tipe: "MASUK",
  jenis: "",
  nama_barang: "",
  merek: "",
  harga: 0,
  no_nota: "",
  tanggal: "",
  jumlah: 1
 })

 async function load(p = 1) {
  try {
   const res = await window.api.listBarang(limit, (p - 1) * limit) // 🔹 ubah preload + backend
   setItems(res)
   setPage(p)
  } catch (e) {
   console.error("listBarang failed", e)
   alert("Gagal mengambil data barang.")
  }
 }

 async function save(e) {
  e.preventDefault()
  if (!form.nama_barang.trim()) return alert("Nama barang harus diisi")
  if (form.tipe === "MASUK" && !form.jenis.trim()) return alert("Jenis barang harus diisi")
  if (!form.merek.trim()) return alert("Merek harus diisi")
  if (!form.no_nota.trim()) return alert("No Nota harus diisi")
  if (!form.tanggal.trim()) return alert("Tanggal harus diisi")
  if (form.harga <= 0) return alert("Harga harus lebih dari 0")
  if (form.jumlah <= 0) return alert("Jumlah harus lebih dari 0")

  try {
   if (form.tipe === "MASUK") {
    await window.api.addBarangMasuk(form)
   } else {
    await window.api.addBarangKeluar(form)
   }
   alert("Data tersimpan")
   setForm({
    ...form,
    nama_barang: "",
    merek: "",
    harga: 0,
    no_nota: "",
    tanggal: "",
    jumlah: 1,
    jenis: form.tipe === "MASUK" ? "" : form.jenis
   })
   load(1)
  } catch (e) {
   console.error("createStockMovement failed", e)
   alert("Gagal menyimpan data.")
  }
 }

 useEffect(() => {
  load(1)
 }, [])

 return (
  <div className="inventory-page">
   <h1 className="page-title">Pencatatan Stok Barang</h1>

   {/* ===== FORM ===== */}
   <div className="form-container">
    <form onSubmit={save} className="form">
     <Field label="Tipe Transaksi">
      <select value={form.tipe} onChange={(e) => setForm({...form, tipe: e.target.value})}>
       <option value="MASUK">Barang Masuk</option>
       <option value="KELUAR">Barang Keluar</option>
      </select>
     </Field>

     <Field label="Jenis">
      <input
       type="text"
       value={form.jenis}
       onChange={(e) => setForm({...form, jenis: e.target.value})}
       placeholder="contoh: Sembako, Elektronik..."
       required={form.tipe === "MASUK"}
      />
     </Field>

     <Field label="Nama Barang">
      <input
       type="text"
       value={form.nama_barang}
       onChange={(e) => setForm({...form, nama_barang: e.target.value})}
       placeholder="nama barang"
       required
      />
     </Field>

     <Field label="Merek Barang">
      <input
       type="text"
       value={form.merek}
       onChange={(e) => setForm({...form, merek: e.target.value})}
       placeholder="merek barang"
       required
      />
     </Field>

     <Field label="Harga">
      <input
       type="text"
       value={formatRupiahInput(form.harga)}
       onChange={(e) => {
        const raw = e.target.value.replace(/\./g, "")
        const num = Number(raw) || 0
        setForm({...form, harga: num})
       }}
       placeholder="contoh: 10.000"
       required
      />
     </Field>

     <Field label="No Nota">
      <input
       type="text"
       value={form.no_nota}
       onChange={(e) => setForm({...form, no_nota: e.target.value})}
       placeholder="nomor nota / faktur"
       required
      />
     </Field>

     <Field label="Tanggal">
      <input type="date" value={form.tanggal} onChange={(e) => setForm({...form, tanggal: e.target.value})} required />
     </Field>

     <Field label="Jumlah">
      <input
       type="number"
       value={form.jumlah}
       onChange={(e) => setForm({...form, jumlah: Number(e.target.value)})}
       min={1}
       required
      />
     </Field>

     <button type="submit" className="btn-save">
      Simpan
     </button>
    </form>
   </div>

   {/* ===== TABEL ===== */}
   <h3 className="section-title">Daftar Stok Barang</h3>
   <div className="table-container">
    <table className="inventory-table">
     <thead>
      <tr>
       <th>Nama Barang</th>
       <th>Jenis</th>
       <th>Merek</th>
       <th>Harga</th>
       <th>No Nota</th>
       <th>Tanggal</th>
       <th>Jumlah</th>
       <th>Tipe</th>
      </tr>
     </thead>
     <tbody>
      {items.length === 0 && (
       <tr>
        <td colSpan="8" style={{textAlign: "center", padding: 16}}>
         Tidak ada data
        </td>
       </tr>
      )}
      {items.map((it, idx) => {
       const tipe = String(it.tipe || "").toUpperCase()
       const label = tipe === "MASUK" ? "Barang Masuk" : "Barang Keluar"
       const color = tipe === "MASUK" ? "#0a7a3a" : "#c82333"
       return (
        <tr key={idx}>
         <td>{it.nama_barang}</td>
         <td>{it.jenis}</td>
         <td>{it.merek}</td>
         <td>{formatRupiah(it.harga)}</td>
         <td>{it.no_nota}</td>
         <td>{formatDate(it.tanggal)}</td>
         <td>{it.jumlah}</td>
         <td style={{color}}>{label}</td>
        </tr>
       )
      })}
     </tbody>
    </table>
   </div>

   {/* ===== PAGINATION ===== */}
   <div className="pagination">
    <button onClick={() => load(page - 1)} disabled={page === 1}>
     ⬅ Prev
    </button>
    <span>Halaman {page}</span>
    <button onClick={() => load(page + 1)} disabled={items.length < limit}>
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
