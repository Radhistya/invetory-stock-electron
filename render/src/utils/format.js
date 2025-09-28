// src/utils/format.js

/**
 * Format Date / string date ke "YYYY-MM-DD"
 * @param {Date|string|number} value
 * @returns {string}
 */
export function formatDate(value) {
 if (!value) return ""
 const d = value instanceof Date ? value : new Date(value)
 if (Number.isNaN(d.getTime())) return ""

 // Daftar nama hari (dari getDay → 0 = Minggu, dst.)
 const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
 const dayName = days[d.getDay()]

 return `${dayName}, ${d.toISOString().slice(0, 10)}`
}

/**
 * Format angka ke Rupiah, misal 10000 -> "Rp 10.000"
 * @param {number} value
 * @returns {string}
 */
export function formatRupiah(value) {
 if (value == null || isNaN(value)) return "Rp 0"
 return new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0
 }).format(value)
}

export function formatRupiahInput(value) {
 if (value == null) return ""
 return value
  .toString()
  .replace(/\D/g, "") // buang semua non-digit
  .replace(/\B(?=(\d{3})+(?!\d))/g, ".") // kasih titik ribuan
}
