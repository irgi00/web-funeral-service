import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import CemeteryMap from "../components/CemeteryMap.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { cemeteries as fallbackCemeteries } from "../data/mockData.js";

function CemeteriesPage() {
  const [cemeteries, setCemeteries] = useState(fallbackCemeteries);

  useEffect(() => {
    api
      .get("/cemeteries")
      .then(setCemeteries)
      .catch(() => setCemeteries(fallbackCemeteries));
  }, []);

  return (
    <div className="page">
      <section className="content-section">
        <SectionTitle
          eyebrow="Daftar TPU"
          title="Kelola pilihan lokasi pemakaman dengan data yang jelas"
          description="Setiap TPU menampilkan alamat, kapasitas lahan, jam operasional, serta detail lokasi untuk membantu keluarga memilih dengan tepat."
        />

        <div className="card-grid">
          {cemeteries.map((cemetery) => (
            <article key={cemetery.id} className="cemetery-card">
              <img src={cemetery.image_url} alt={cemetery.name} />
              <div className="cemetery-card-body">
                <span>{cemetery.city}</span>
                <h3>{cemetery.name}</h3>
                <p>{cemetery.description}</p>
                <div className="detail-row">
                  <strong>{cemetery.available_plots}</strong>
                  <small>Lahan tersedia</small>
                </div>
                <div className="detail-row">
                  <strong>{cemetery.operational_hours}</strong>
                  <small>Jam operasional</small>
                </div>
                <p className="muted">{cemetery.address}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section">
        <SectionTitle
          eyebrow="Visualisasi Lokasi"
          title="Marker TPU, posisi user, dan rute dengan fallback eksternal"
          description="Komponen peta ini menggunakan Leaflet dan siap terhubung ke layanan routing self-hosted tanpa mengubah endpoint backend yang sudah ada."
        />
        <CemeteryMap cemeteries={cemeteries} />
      </section>
    </div>
  );
}

export default CemeteriesPage;
