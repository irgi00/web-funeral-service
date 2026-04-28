import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";
import StatCard from "../components/StatCard.jsx";

const fallback = {
  summary: {
    total_bookings: 184,
    active_bookings: 32,
    pending_payments: 11,
    available_plots: 421,
    revenue: 256500000
  },
  recentBookings: [
    {
      booking_code: "BKM-1745475001000",
      status: "submitted",
      total_amount: 7800000,
      full_name: "Ayu Kartika",
      cemetery_name: "TPU Al-Hijau Memorial Park",
      created_at: "2026-04-24 10:00:00"
    },
    {
      booking_code: "BKM-1745475002000",
      status: "approved",
      total_amount: 6200000,
      full_name: "Rudi Saputra",
      cemetery_name: "TPU Sentosa Abadi",
      created_at: "2026-04-24 11:30:00"
    }
  ]
};

function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(fallback);

  useEffect(() => {
    api.get("/admin/dashboard").then(setDashboard).catch(() => setDashboard(fallback));
  }, []);

  return (
    <div className="page">
      <section className="content-section">
        <SectionTitle
          eyebrow="Dashboard Admin"
          title="Pantau statistik pemesanan, pembayaran, dan lahan tersedia"
          description="Admin dapat mengelola data master, memverifikasi pembayaran, memantau booking aktif, dan menyiapkan laporan transaksi."
        />

        <div className="hero-card-grid">
          <StatCard label="Total Booking" value={dashboard.summary.total_bookings} helper="Semua pesanan tercatat" />
          <StatCard label="Booking Aktif" value={dashboard.summary.active_bookings} helper="Perlu tindak lanjut" />
          <StatCard
            label="Pembayaran Pending"
            value={dashboard.summary.pending_payments}
            helper="Menunggu verifikasi"
          />
          <StatCard
            label="Pendapatan"
            value={`Rp ${Number(dashboard.summary.revenue).toLocaleString("id-ID")}`}
            helper="Pembayaran tervalidasi"
          />
        </div>

        <div className="table-card">
          <h3>Booking Terbaru</h3>
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Pelanggan</th>
                <th>TPU</th>
                <th>Status</th>
                <th>Total</th>
                <th>Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentBookings.map((item) => (
                <tr key={item.booking_code}>
                  <td>{item.booking_code}</td>
                  <td>{item.full_name}</td>
                  <td>{item.cemetery_name}</td>
                  <td>{item.status}</td>
                  <td>Rp {Number(item.total_amount).toLocaleString("id-ID")}</td>
                  <td>{item.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboardPage;

