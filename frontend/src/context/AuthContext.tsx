import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as authService from "../api/auth-service";
import { TOKEN_KEY, getStatus } from "../api/client";
import type { User } from "../types/user";

// EventsContext etkinlikleri nasıl paylaşıyorsa, AuthContext de kullanıcıyı öyle paylaşır.
interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me yanıtı gelene kadar karar verilmez.
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur:
  // açılışta token varsa /auth/me'ye sorup kullanıcıyı geri yükle.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return; // token yok: yapacak bir şey yok

    authService
      .getCurrentUser()
      .then((me) => setUser(me))
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → sil.
        if (getStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const { token, user: loggedIn } = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedIn);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider yok");
  return value;
}
