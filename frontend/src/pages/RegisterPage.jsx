import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";

function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: ""
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await api.post("/auth/register", form);
      setMessage("Registrasi berhasil. Anda akan diarahkan ke halaman login.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      setMessage(`${error.message}. Pada demo ini Anda tetap bisa lanjut ke login.`);
    }
  };

  return (
    <div className="page">
      <section className="content-section narrow-section">
        <SectionTitle
          eyebrow="Registrasi"
          title="Buat akun pelanggan"
          description="Pelanggan perlu membuat akun untuk booking, upload dokumen, pembayaran, dan tracking transaksi."
        />

        <form className="auth-card" onSubmit={handleSubmit}>
          <label>
            Nama Lengkap
            <input
              value={form.full_name}
              onChange={(event) => setForm({ ...form, full_name: event.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            Nomor Telepon
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          <button className="primary-button wide-button" type="submit">
            Daftar
          </button>
          {message && <p className="form-message">{message}</p>}
        </form>
      </section>
    </div>
  );
}

export default RegisterPage;

