import { Link } from "react-router-dom";

import CemeteryMap from "../components/CemeteryMap.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import StatCard from "../components/StatCard.jsx";
import { cemeteries, funeralServices } from "../data/mockData.js";

function HomePage() {
  return (
    <div className="page">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">Rapid Digital Funeral Service</span>
          <h2>Booking lahan makam dan layanan pemakaman dalam satu platform yang cepat dan transparan.</h2>
          <p>
            MemorialCare membantu keluarga menemukan TPU terdekat, memilih lahan makam, memesan
            layanan pendukung, mengunggah dokumen, dan memantau status pemesanan secara real time.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/booking">
              Mulai Booking
            </Link>
            <Link className="ghost-button" to="/cemeteries">
              Lihat TPU
            </Link>
          </div>
        </div>

        <div className="hero-card-grid">
          <StatCard label="TPU Tersedia" value="30+" helper="Siap ditampilkan di peta digital" />
          <StatCard label="Layanan Pemakaman" value="6 Paket" helper="Bisa dipilih sesuai kebutuhan" />
          <StatCard label="Transparansi Status" value="24/7" helper="Tracking proses dan pembayaran" />
          <StatCard label="Pendekatan RAD" value="4 Fase" helper="Iteratif, cepat, dan adaptif" />
        </div>
      </section>

      <section className="content-section">
        <SectionTitle
          eyebrow="Layanan Utama"
          title="Semua kebutuhan pemakaman ditangani dalam satu alur digital"
          description="Pengguna dapat memesan lahan makam, layanan prosesi, upload dokumen, dan pembayaran tanpa proses manual yang berulang."
        />

        <div className="feature-grid">
          {funeralServices.map((service) => (
            <article key={service.id} className="feature-card">
              <span>{service.category}</span>
              <h3>{service.name}</h3>
              <p>Harga mulai Rp {service.price.toLocaleString("id-ID")}</p>
              <small>Satuan {service.unit}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section">
        <SectionTitle
          eyebrow="Peta Lokasi"
          title="Temukan TPU terdekat dan buka petunjuk arah saat dibutuhkan"
          description="Integrasi Leaflet membantu keluarga melihat posisi TPU, lokasi pengguna, dan opsi rute internal maupun petunjuk arah eksternal."
        />
        <CemeteryMap cemeteries={cemeteries} />
      </section>
    </div>
  );
}

export default HomePage;
