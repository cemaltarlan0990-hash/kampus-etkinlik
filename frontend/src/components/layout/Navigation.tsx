import { startTransition } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Menü duruma göre değişir: useAuth ile user'a bakıp karar verir.
// NavLink açık sayfanın linkine kendisi aria-current="page" ekler; CSS onu boyar.
// end: onsuz "/" her adresle eşleşir, Ana Sayfa hep aktif görünür.
function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Çıkış: token silinir, ad kaybolur, ana sayfaya dönülür.
  // İkisi aynı geçişte (startTransition): React Router adres değişimini geçiş olarak
  // uygular; user null'a ayrı ve önce çizilirse korumalı sayfadaki ProtectedRoute
  // kullanıcıyı ana sayfa yerine giriş sayfasına atar.
  function handleLogout() {
    startTransition(() => {
      navigate("/");
      logout();
    });
  }

  return (
    <div className="site-baslik menu-cubugu">
      <nav className="kabuk menu">
        <NavLink to="/" end>
          Ana Sayfa
        </NavLink>
        <NavLink to="/events">Etkinlikler</NavLink>

        {user ? (
          <>
            <NavLink to="/admin">Yönetim</NavLink>
            <span className="menu-kullanici">
              <span className="kullanici-adi">{user.name}</span>
              <button type="button" className="cikis" onClick={handleLogout}>
                Çıkış
              </button>
            </span>
          </>
        ) : (
          <>
            <NavLink to="/login">Giriş</NavLink>
            <NavLink to="/register">Kayıt</NavLink>
          </>
        )}
      </nav>
    </div>
  );
}

export default Navigation;
