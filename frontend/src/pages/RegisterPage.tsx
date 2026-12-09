import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth-service";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getStatus } from "../api/client";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

// LoginPage'in kalıbı + Ad Soyad ve Şifre (tekrar).
function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Alan kontrolleri.
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      // 2. Kayıt, 3. başarılıysa aynı bilgilerle giriş ve yönetim sayfası.
      await register({ name: name.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      // 4. Hata: mesaj formun üstünde, yazılanlar silinmez.
      setServerError(getStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Kayıt Ol</h2>
      <section className="form-kutusu">
        {serverError && (
          <div className="uyari-kutusu" role="alert">
            <p>{serverError}</p>
          </div>
        )}

        <form className="form" noValidate onSubmit={handleSubmit}>
          <div className="alanlar">
            <p className="alan">
              <label htmlFor="name">Ad Soyad</label>
              <input
                type="text"
                id="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={errors.name ? true : undefined}
              />
              <span className="hata-metni">{errors.name}</span>
            </p>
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? true : undefined}
              />
              <span className="hata-metni">{errors.password}</span>
            </p>
            <p className="alan">
              <label htmlFor="password2">Şifre (tekrar)</label>
              <input
                type="password"
                id="password2"
                autoComplete="new-password"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                aria-invalid={errors.password2 ? true : undefined}
              />
              <span className="hata-metni">{errors.password2}</span>
            </p>
          </div>

          <div className="dugmeler">
            <button type="submit" disabled={submitting}>
              {submitting ? "Kaydediliyor..." : "Kayıt ol"}
            </button>
          </div>
        </form>

        <p className="form-baglantilar">
          <span>
            Zaten hesabın var mı? <Link to="/login">Giriş yap</Link>
          </span>
        </p>
      </section>
    </>
  );
}

export default RegisterPage;
