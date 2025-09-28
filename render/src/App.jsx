import React from "react"
import {Routes, Route} from "react-router-dom"
import Home from "./pages/Home"
import Inventory from "./pages/Inventory/Inventory"
import Finance from "./pages/Finance/Finance"
import InventoryOut from "./pages/InventoryOut/InventoryOut"
import InventoryIn from "./pages/InventoryIn/InventoryIn"
import FinanceIn from "./pages/FinanceIn/FinanceIn"
import FinanceOut from "./pages/FinanceOut/FinanceOut"
import Sidebar from "./components/sidebar/Sidebar"
import "./App.css"

export default function App() {
 return (
  <div className="app-container">
   <Sidebar />
   <div className="app-content">
    <Routes>
     <Route path="/" element={<Home />} />
     <Route path="/inventory" element={<Inventory />} />
     <Route path="/inventory/out" element={<InventoryOut />} /> {/* 🔹 halaman baru */}
     <Route path="/inventory/in" element={<InventoryIn />} />
     <Route path="/finance" element={<Finance />} />
     <Route path="/finance/in" element={<FinanceIn />} />
     <Route path="/finance/out" element={<FinanceOut />} />
    </Routes>
   </div>
  </div>
 )
}
