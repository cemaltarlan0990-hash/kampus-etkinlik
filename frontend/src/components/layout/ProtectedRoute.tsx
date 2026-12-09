import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../common/StatusMessage";

// Giriş isteyen sayfaları sarar (yönetim, ekleme, düzenleme).
// Gizleme güvenlik değildir: asıl kontrol backend'de (401, 403); bu bileşen arayüzü yönlendirir.
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  // Token kontrolü bitmeden karar verme: yoksa giriş yapmış kullanıcı
  // sayfayı yenileyince /auth/me yanıtı gelmeden giriş sayfasına atılır.
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default ProtectedRoute;
