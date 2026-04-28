import { useState } from "react";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";

function TrackingPage() {
  const [bookingCode, setBookingCode] = useState("BKM-1745473333000");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const data = await api.get(`/bookings/track/${bookingCode}`);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(`${err.message}. Gunakan backend dan data MySQL agar tracking live aktif.`);
    }
  };

  return (
    <div className="page">
      <section className="content-section narrow-section">
        <SectionTitle
          eyebrow="Tracking Pesanan"
          title="Cek status booking, dokumen, dan pembayaran"
          description="Pelanggan dapat memantau tahapan pemesanan mulai dari submit, verifikasi dokumen, konfirmasi pembayaran, hingga persetujuan akhir."
        />

        <form className="tracking-form" onSubmit={handleSearch}>
          <input value={bookingCode} onChange={(event) => setBookingCode(event.target.value)} />
          <button className="primary-button" type="submit">
            Lacak
          </button>
        </form>

        {error && <p className="form-message">{error}</p>}

        {result && (
          <article className="tracking-card">
            <div>
              <span>Kode Booking</span>
              <h3>{result.booking_code}</h3>
            </div>
            <div className="tracking-grid">
              <div>
                <small>Status Booking</small>
                <strong>{result.status}</strong>
              </div>
              <div>
                <small>Status Pembayaran</small>
                <strong>{result.payment_status}</strong>
              </div>
              <div>
                <small>Status Dokumen</small>
                <strong>{result.document_status}</strong>
              </div>
              <div>
                <small>Jadwal</small>
                <strong>
                  {result.burial_date} {result.burial_time}
                </strong>
              </div>
            </div>
          </article>
        )}
      </section>
    </div>
  );
}

export default TrackingPage;

