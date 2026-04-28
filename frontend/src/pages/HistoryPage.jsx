import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";
import { history as fallbackHistory } from "../data/mockData.js";

function HistoryPage() {
  const [rows, setRows] = useState(fallbackHistory);

  useEffect(() => {
    api.get("/bookings/mine").then(setRows).catch(() => setRows(fallbackHistory));
  }, []);

  return (
    <div className="page">
      <section className="content-section">
        <SectionTitle
          eyebrow="Riwayat Transaksi"
          title="Pantau seluruh pesanan dan status layanan"
          description="Halaman ini menampilkan histori booking pelanggan, kode booking, TPU tujuan, total transaksi, dan progres pembayaran."
        />

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>TPU</th>
                <th>Plot</th>
                <th>Status</th>
                <th>Pembayaran</th>
                <th>Total</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.booking_code}</td>
                  <td>{row.cemetery_name}</td>
                  <td>{row.plot_code}</td>
                  <td>{row.status}</td>
                  <td>{row.payment_status}</td>
                  <td>Rp {Number(row.total_amount).toLocaleString("id-ID")}</td>
                  <td>{row.burial_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default HistoryPage;

