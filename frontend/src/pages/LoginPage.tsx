import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getStatus } from "../api/client";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Önce vizedeki alan kontrolleri.
    const found: { email?: string; password?: string } = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;

    // 2. Geçtiyse login; istek sürerken düğme kilitli.
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/admin"); // 3. Başarılı: yönetim sayfası
    } catch (err) {
      // 4. Hata: form temizlenmez, mesaj formun üstünde. Hangisinin yanlış olduğu söylenmez.
      setServerError(getStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Giriş</h2>
      <section className="form-kutusu">
        {serverError && (
          <div className="uyari-kutusu" role="alert">
            <p>{serverError}</p>
          </div>
        )}

        <form className="form" noValidate onSubmit={handleSubmit}>
          <div className="alanlar">
            <p className="alan">
              <label htmlFor="email">E-posta</label>
              <input
                type="email"
                id="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? true : undefined}
              />
              <span className="hata-metni">{errors.email}</span>
            </p>
            <p className="alan">
              <label htmlFor="password">Şifre</label>
              <input
                type="password"
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? true : undefined}
              />
              <span className="hata-metni">{errors.password}</span>
            </p>
          </div>

          <div className="dugmeler">
            <button type="submit" disabled={submitting}>
              {submitting ? "Giriş yapılıyor..." : "Giriş yap"}
            </button>
          </div>
        </form>

        <p className="form-baglantilar">
          <Link to="/forgot-password">Şifremi unuttum</Link>
          <Link to="/register">Kayıt ol</Link>
        </p>
      </section>
    </>
  );
}

export default LoginPage;
