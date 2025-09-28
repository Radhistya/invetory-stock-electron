import React, {useEffect, useState} from "react"
import {Link} from "react-router-dom"
import {formatRupiah} from "../utils/format"
import DashboardCard from "../components/DashboardCard/DashboardCard"
import {LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer} from "recharts"
import "./Home.css"

export default function Home() {
 const [data, setData] = useState({
  barangMasukToday: 0,
  barangKeluarToday: 0,
  uangMasukToday: 0,
  uangKeluarToday: 0,
  pemasukan7: [],
  pemasukan30: [],
  pengeluaran7: [],
  pengeluaran30: [],
  barangMasuk7: [],
  barangMasuk30: [],
  barangKeluar7: [],
  barangKeluar30: []
 })

 async function load() {
  try {
   const res = await window.api.getDashboard()
   setData(res)
  } catch (e) {
   console.error("getDashboard failed", e)
   alert("Gagal mengambil data dashboard. Pastikan MySQL berjalan.")
  }
 }

 useEffect(() => {
  load()
  const off = window.api.onDataUpdated(() => load())
  return () => off && off()
 }, [])

 // hitung total ringkasan dengan aman
 const totalPemasukan7 = (data.pemasukan7 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalPemasukan30 = (data.pemasukan30 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalPengeluaran7 = (data.pengeluaran7 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalPengeluaran30 = (data.pengeluaran30 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalBarangMasuk7 = (data.barangMasuk7 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalBarangMasuk30 = (data.barangMasuk30 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalBarangKeluar7 = (data.barangKeluar7 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)
 const totalBarangKeluar30 = (data.barangKeluar30 || []).reduce((sum, r) => sum + Number(r.total || 0), 0)

 return (
  <div className="home-page">
   <h1 className="home-title">Dashboard</h1>

   {/* ====== DASHBOARD HARI INI ====== */}
   <div className="card-row">
    <DashboardCard
     title="Barang Masuk Hari Ini"
     value={data.barangMasukToday}
     action={<Link to="/inventory">Lihat detail</Link>}
    />
    <DashboardCard
     title="Barang Keluar Hari Ini"
     value={data.barangKeluarToday}
     action={<Link to="/inventory">Lihat detail</Link>}
    />
    <DashboardCard
     title="Uang Masuk Hari Ini"
     value={formatRupiah(data.uangMasukToday)}
     action={<Link to="/finance">Lihat detail</Link>}
    />
    <DashboardCard
     title="Uang Keluar Hari Ini"
     value={formatRupiah(data.uangKeluarToday)}
     action={<Link to="/finance">Lihat detail</Link>}
    />
   </div>

   {/* ====== PEMASUKAN & PENGELUARAN 7 HARI ====== */}
   <div className="summary-row">
    <div className="summary-cards">
     <DashboardCard title="Total Uang Masuk 7 Hari" value={formatRupiah(totalPemasukan7)} />
     <DashboardCard title="Total Uang Keluar 7 Hari" value={formatRupiah(totalPengeluaran7)} />
    </div>
    <div className="summary-chart">
     <h3>Pemasukan 7 Hari</h3>
     <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
       <LineChart data={data.pemasukan7}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(val) => formatRupiah(val)} />
        <Line type="monotone" dataKey="total" stroke="#0f5132" />
       </LineChart>
      </ResponsiveContainer>
     </div>
    </div>
   </div>

   {/* ====== PEMASUKAN & PENGELUARAN 30 HARI ====== */}
   <div className="summary-row">
    <div className="summary-cards">
     <DashboardCard title="Total Uang Masuk 30 Hari" value={formatRupiah(totalPemasukan30)} />
     <DashboardCard title="Total Uang Keluar 30 Hari" value={formatRupiah(totalPengeluaran30)} />
    </div>
    <div className="summary-chart">
     <h3>Pemasukan 30 Hari</h3>
     <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
       <LineChart data={data.pemasukan30}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(val) => formatRupiah(val)} />
        <Line type="monotone" dataKey="total" stroke="#0f5132" />
       </LineChart>
      </ResponsiveContainer>
     </div>
    </div>
   </div>

   {/* ====== BARANG MASUK & KELUAR 7 HARI ====== */}
   <div className="summary-row">
    <div className="summary-cards">
     <DashboardCard title="Total Barang Masuk 7 Hari" value={totalBarangMasuk7} />
     <DashboardCard title="Total Barang Keluar 7 Hari" value={totalBarangKeluar7} />
    </div>
    <div className="summary-chart">
     <h3>Barang Masuk 7 Hari</h3>
     <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
       <LineChart data={data.barangMasuk7}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="total" stroke="#1d4ed8" />
       </LineChart>
      </ResponsiveContainer>
     </div>
    </div>
   </div>

   {/* ====== BARANG MASUK & KELUAR 30 HARI ====== */}
   <div className="summary-row">
    <div className="summary-cards">
     <DashboardCard title="Total Barang Masuk 30 Hari" value={totalBarangMasuk30} />
     <DashboardCard title="Total Barang Keluar 30 Hari" value={totalBarangKeluar30} />
    </div>
    <div className="summary-chart">
     <h3>Barang Masuk 30 Hari</h3>
     <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
       <LineChart data={data.barangMasuk30}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="total" stroke="#1d4ed8" />
       </LineChart>
      </ResponsiveContainer>
     </div>
    </div>
   </div>
  </div>
 )
}
