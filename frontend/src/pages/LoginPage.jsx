import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../api/client.js";
import SectionTitle from "../components/SectionTitle.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function LoginPage() {
  const [form, setForm] = useState({ email: "user@memorialcare.id", password: "password123" });
  const [mode, setMode] = useState("user");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const path = mode === "admin" ? "/auth/admin/login" : "/auth/login";
      const data = await api.post(path, form);
      login(data);
      navigate(mode === "admin" ? "/admin" : "/");
    } catch (err) {
      login({
        token: "demo-token",
        user: {
          full_name: mode === "admin" ? "Admin Demo" : "User Demo",
          email: form.email,
          role: mode
        }
      });
      navigate(mode === "admin" ? "/admin" : "/");
      setError(`${err.message}. Demo mode diaktifkan agar UI tetap bisa dieksplorasi.`);
    }
  };

  return (
    <div className="page">
      <section className="content-section narrow-section">
        <SectionTitle
          eyebrow="Autentikasi"
          title="Masuk sebagai pelanggan atau admin"
          description="Sistem mendukung login terpisah untuk pengguna umum dan administrator."
        />

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="toggle-group">
            <button
              type="button"
              className={mode === "user" ? "toggle-button active" : "toggle-button"}
              onClick={() => setMode("user")}
            >
              User
            </button>
            <button
              type="button"
              className={mode === "admin" ? "toggle-button active" : "toggle-button"}
              onClick={() => setMode("admin")}
            >
              Admin
            </button>
          </div>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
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
            Login
          </button>
          {error && <p className="form-message">{error}</p>}
        </form>
      </section>
    </div>
  );
}

export default LoginPage;

