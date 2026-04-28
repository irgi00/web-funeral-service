import { useEffect, useMemo, useState } from "react";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";
import {
  cemeteries as fallbackCemeteries,
  funeralServices as fallbackServices,
  gravePlots as fallbackPlots
} from "../data/mockData.js";

const initialForm = {
  cemetery_id: 1,
  grave_plot_id: 1,
  burial_date: "",
  burial_time: "",
  deceased_name: "",
  deceased_gender: "male",
  relationship_to_user: "",
  plot_type: "standard",
  service_address: "",
  pickup_address: "",
  notes: "",
  payment_method: "bank_transfer",
  payment_reference: ""
};

function BookingPage() {
  const [form, setForm] = useState(initialForm);
  const [selectedServices, setSelectedServices] = useState([]);
  const [cemeteries, setCemeteries] = useState(fallbackCemeteries);
  const [services, setServices] = useState(fallbackServices);
  const [plots, setPlots] = useState(fallbackPlots.filter((plot) => plot.cemetery_id === 1));
  const [message, setMessage] = useState("");
  const [documentFile, setDocumentFile] = useState(null);
  const [documentType, setDocumentType] = useState("surat_kematian");
  const [paymentProof, setPaymentProof] = useState(null);

  useEffect(() => {
    api.get("/cemeteries").then(setCemeteries).catch(() => setCemeteries(fallbackCemeteries));
    api.get("/services").then(setServices).catch(() => setServices(fallbackServices));
  }, []);

  useEffect(() => {
    api
      .get(`/cemeteries/${form.cemetery_id}`)
      .then((data) => {
        const availablePlots = (data.plots || []).filter((plot) => plot.status === "available");
        setPlots(availablePlots);
        if (availablePlots.length) {
          setForm((current) => ({
            ...current,
            grave_plot_id: availablePlots[0].id,
            plot_type: availablePlots[0].plot_type
          }));
        }
      })
      .catch(() => {
        const localPlots = fallbackPlots.filter(
          (plot) => plot.cemetery_id === form.cemetery_id && plot.status === "available"
        );
        setPlots(localPlots);
        if (localPlots.length) {
          setForm((current) => ({
            ...current,
            grave_plot_id: localPlots[0].id,
            plot_type: localPlots[0].plot_type
          }));
        }
      });
  }, [form.cemetery_id]);

  const totalAmount = useMemo(() => {
    const selectedPlot = plots.find((plot) => plot.id === form.grave_plot_id);
    const plotPrice = Number(
      selectedPlot?.price ||
        (form.plot_type === "premium" ? 5500000 : form.plot_type === "family" ? 8000000 : 3500000)
    );
    const serviceTotal = selectedServices.reduce((acc, item) => acc + item.price, 0);
    return plotPrice + serviceTotal;
  }, [form.grave_plot_id, form.plot_type, plots, selectedServices]);

  const toggleService = (service) => {
    setSelectedServices((current) =>
      current.find((item) => item.id === service.id)
        ? current.filter((item) => item.id !== service.id)
        : [...current, service]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      total_amount: totalAmount,
      services: selectedServices.map((service) => ({
        funeral_service_id: service.id,
        quantity: 1,
        unit_price: service.price,
        subtotal: service.price
      }))
    };

    try {
      const booking = await api.post("/bookings", payload);

      if (documentFile) {
        const documentForm = new FormData();
        documentForm.append("document", documentFile);
        documentForm.append("document_type", documentType);
        await api.form(`/bookings/${booking.id}/documents`, documentForm);
      }

      const paymentForm = new FormData();
      paymentForm.append("booking_id", booking.id);
      paymentForm.append("payment_method", form.payment_method);
      paymentForm.append("amount", String(totalAmount));
      paymentForm.append("payment_reference", form.payment_reference || `AUTO-${booking.booking_code}`);
      if (paymentProof) {
        paymentForm.append("proof", paymentProof);
      }
      await api.form("/payments", paymentForm);

      setMessage("Booking, upload dokumen, dan submit pembayaran berhasil dikirim ke sistem.");
      setForm(initialForm);
      setSelectedServices([]);
      setDocumentFile(null);
      setPaymentProof(null);
    } catch (error) {
      setMessage(`${error.message}. Untuk demo UI, formulir tetap bisa digunakan sebagai simulasi alur.`);
    }
  };

  return (
    <div className="page">
      <section className="content-section">
        <SectionTitle
          eyebrow="Form Booking"
          title="Pesan lahan makam dan layanan pemakaman dalam satu transaksi"
          description="Alur ini mengikuti kebutuhan utama pelanggan: pilih TPU, tentukan tipe lahan, pilih layanan tambahan, lalu lanjutkan pembayaran dan upload dokumen."
        />

        <form className="booking-grid" onSubmit={handleSubmit}>
          <div className="form-card">
            <h3>Informasi Pemesanan</h3>
            <label>
              TPU
              <select
                value={form.cemetery_id}
                onChange={(event) => setForm({ ...form, cemetery_id: Number(event.target.value) })}
              >
                {cemeteries.map((cemetery) => (
                  <option key={cemetery.id} value={cemetery.id}>
                    {cemetery.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Plot Lahan Tersedia
              <select
                value={form.grave_plot_id}
                onChange={(event) => {
                  const nextPlot = plots.find((plot) => plot.id === Number(event.target.value));
                  setForm({
                    ...form,
                    grave_plot_id: Number(event.target.value),
                    plot_type: nextPlot?.plot_type || form.plot_type
                  });
                }}
              >
                {plots.map((plot) => (
                  <option key={plot.id} value={plot.id}>
                    {plot.plot_code} - {plot.plot_type} - Rp {Number(plot.price).toLocaleString("id-ID")}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tipe Lahan
              <select
                value={form.plot_type}
                onChange={(event) => setForm({ ...form, plot_type: event.target.value })}
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="family">Family</option>
              </select>
            </label>
            <label>
              Nama Jenazah
              <input
                value={form.deceased_name}
                onChange={(event) => setForm({ ...form, deceased_name: event.target.value })}
                placeholder="Nama lengkap jenazah"
              />
            </label>
            <label>
              Hubungan dengan Pemesan
              <input
                value={form.relationship_to_user}
                onChange={(event) => setForm({ ...form, relationship_to_user: event.target.value })}
                placeholder="Contoh: Anak kandung"
              />
            </label>
            <div className="two-column">
              <label>
                Tanggal Pemakaman
                <input
                  type="date"
                  value={form.burial_date}
                  onChange={(event) => setForm({ ...form, burial_date: event.target.value })}
                />
              </label>
              <label>
                Jam
                <input
                  type="time"
                  value={form.burial_time}
                  onChange={(event) => setForm({ ...form, burial_time: event.target.value })}
                />
              </label>
            </div>
            <label>
              Jenis Kelamin Jenazah
              <select
                value={form.deceased_gender}
                onChange={(event) => setForm({ ...form, deceased_gender: event.target.value })}
              >
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </label>
            <label>
              Alamat Layanan
              <textarea
                rows="4"
                value={form.service_address}
                onChange={(event) => setForm({ ...form, service_address: event.target.value })}
                placeholder="Alamat rumah duka / lokasi penjemputan"
              />
            </label>
            <label>
              Titik Penjemputan
              <textarea
                rows="3"
                value={form.pickup_address}
                onChange={(event) => setForm({ ...form, pickup_address: event.target.value })}
                placeholder="Rumah sakit, rumah duka, atau alamat penjemputan"
              />
            </label>
          </div>

          <div className="form-card">
            <h3>Layanan Tambahan</h3>
            <div className="service-choice-list">
              {services.map((service) => {
                const active = selectedServices.find((item) => item.id === service.id);
                return (
                  <button
                    type="button"
                    key={service.id}
                    className={active ? "service-chip active" : "service-chip"}
                    onClick={() => toggleService(service)}
                  >
                    <strong>{service.name}</strong>
                    <span>Rp {service.price.toLocaleString("id-ID")}</span>
                  </button>
                );
              })}
            </div>

            <label>
              Catatan Tambahan
              <textarea
                rows="5"
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                placeholder="Kebutuhan khusus keluarga atau catatan prosesi"
              />
            </label>

            <label>
              Metode Pembayaran
              <select
                value={form.payment_method}
                onChange={(event) => setForm({ ...form, payment_method: event.target.value })}
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="virtual_account">Virtual Account</option>
                <option value="ewallet">E-Wallet</option>
                <option value="credit_card">Kartu Kredit</option>
              </select>
            </label>
            <label>
              Referensi Pembayaran
              <input
                value={form.payment_reference}
                onChange={(event) => setForm({ ...form, payment_reference: event.target.value })}
                placeholder="Nomor VA / kode transaksi / catatan"
              />
            </label>
            <label>
              Dokumen Persyaratan
              <select value={documentType} onChange={(event) => setDocumentType(event.target.value)}>
                <option value="surat_kematian">Surat Kematian</option>
                <option value="ktp_pemohon">KTP Pemohon</option>
                <option value="kk">Kartu Keluarga</option>
                <option value="surat_izin">Surat Izin</option>
                <option value="dokumen_lain">Dokumen Lain</option>
              </select>
            </label>
            <label>
              Upload Dokumen
              <input type="file" onChange={(event) => setDocumentFile(event.target.files?.[0] || null)} />
            </label>
            <label>
              Upload Bukti Pembayaran
              <input type="file" onChange={(event) => setPaymentProof(event.target.files?.[0] || null)} />
            </label>
            <div className="summary-box">
              <p>Estimasi total pembayaran</p>
              <h3>Rp {totalAmount.toLocaleString("id-ID")}</h3>
              <small>Belum termasuk penyesuaian biaya operasional khusus.</small>
            </div>

            <button className="primary-button wide-button" type="submit">
              Kirim Booking
            </button>
            {message && <p className="form-message">{message}</p>}
          </div>
        </form>
      </section>
    </div>
  );
}

export default BookingPage;
