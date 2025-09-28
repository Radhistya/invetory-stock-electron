import React, {useState} from "react"
import {Link, useLocation} from "react-router-dom"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"
import {
 faChevronDown,
 faChevronRight,
 faBox,
 faDolly,
 faMoneyBillWave,
 faMoneyCheckAlt,
 faBoxesStacked,
 faHome,
 faCube,
 faMoneyBill
} from "@fortawesome/free-solid-svg-icons"
import "./Sidebar.css"

export default function Sidebar() {
 const loc = useLocation()
 const [openInventory, setOpenInventory] = useState(false)
 const [openFinance, setOpenFinance] = useState(false)

 const styleLink = (active) => ({
  display: "block",
  padding: "10px 16px",
  color: active ? "white" : "#0f5132",
  background: active ? "#0f8554" : "transparent",
  borderRadius: 6,
  marginBottom: 6,
  textDecoration: "none",
  fontWeight: 600
 })

 return (
  <div className="sidebar">
   <h2>Management Stock</h2>
   <nav style={{marginTop: 20}}>
    <Link to="/" style={styleLink(loc.pathname === "/")}>
     <FontAwesomeIcon icon={faHome} />
     Home
    </Link>

    {/* Inventory */}
    <div
     onClick={() => setOpenInventory(!openInventory)}
     style={{...styleLink(loc.pathname.startsWith("/inventory")), cursor: "pointer"}}>
     <FontAwesomeIcon icon={faCube} />
     Stock Barang
     <FontAwesomeIcon icon={openInventory ? faChevronDown : faChevronRight} style={{float: "right"}} />
    </div>
    {openInventory && (
     <div style={{marginLeft: 16}}>
      <Link to="/inventory" style={styleLink(loc.pathname === "/inventory")}>
       <FontAwesomeIcon icon={faBoxesStacked} style={{marginRight: 6}} />
       Managamen Stock
      </Link>
      <Link to="/inventory/in" style={styleLink(loc.pathname === "/inventory/in")}>
       <FontAwesomeIcon icon={faBox} style={{marginRight: 6}} />
       Barang Masuk
      </Link>
      <Link to="/inventory/out" style={styleLink(loc.pathname === "/inventory/out")}>
       <FontAwesomeIcon icon={faDolly} style={{marginRight: 6}} />
       Barang Keluar
      </Link>
     </div>
    )}

    {/* Finance */}
    <div
     onClick={() => setOpenFinance(!openFinance)}
     style={{...styleLink(loc.pathname.startsWith("/finance")), cursor: "pointer"}}>
     <FontAwesomeIcon icon={faMoneyBill} />
     Arus Kas
     <FontAwesomeIcon icon={openFinance ? faChevronDown : faChevronRight} style={{float: "right"}} />
    </div>
    {openFinance && (
     <div style={{marginLeft: 16}}>
      <Link to="/finance" style={styleLink(loc.pathname === "/finance")}>
       <FontAwesomeIcon icon={faMoneyBillWave} style={{marginRight: 6}} />
       Managemen Uang
      </Link>
      <Link to="/finance/in" style={styleLink(loc.pathname === "/finance/in")}>
       <FontAwesomeIcon icon={faMoneyBillWave} style={{marginRight: 6}} />
       Uang Masuk
      </Link>
      <Link to="/finance/out" style={styleLink(loc.pathname === "/finance/out")}>
       <FontAwesomeIcon icon={faMoneyCheckAlt} style={{marginRight: 6}} />
       Uang Keluar
      </Link>
     </div>
    )}
   </nav>
  </div>
 )
}
