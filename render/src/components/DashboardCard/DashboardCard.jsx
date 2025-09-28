import React from "react"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"
import {
 faBoxes, // untuk barang masuk
 faDolly, // untuk barang keluar
 faMoneyBillWave, // untuk uang masuk
 faMoneyCheckAlt, // untuk uang keluar
 faChartLine
} from "@fortawesome/free-solid-svg-icons"
import "./DashboardCard.css"

export default function DashboardCard({title, value, action}) {
 const getIcon = () => {
  const t = title.toLowerCase()
  if (t.includes("barang masuk")) return faBoxes
  if (t.includes("barang keluar")) return faDolly
  if (t.includes("uang masuk")) return faMoneyBillWave
  if (t.includes("uang keluar")) return faMoneyCheckAlt
  return faChartLine
 }

 return (
  <div className="dashboard-card">
   <div className="dashboard-card-title">
    <FontAwesomeIcon icon={getIcon()} />
    {title}
   </div>
   <div className="dashboard-card-value">{value}</div>
   {action && <div className="dashboard-card-action">{action}</div>}
  </div>
 )
}
