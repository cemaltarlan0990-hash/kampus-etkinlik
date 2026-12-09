import axios from "axios";

// Ortak Axios istemcisi: bütün istekler buradan geçer.
// Adres yalnızca .env'den gelir (VITE_API_BASE_URL); kodda sabit adres yok.
export const TOKEN_KEY = "token";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Request interceptor: her istek gönderilmeden hemen önce çalışır.
// localStorage'da token varsa Authorization başlığına "Bearer <token>" yazar;
// böylece hiçbir serviste token'ı elle eklemeyiz.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir.
export function getErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) return "Beklenmeyen bir hata oluştu.";
  // response yoksa sunucuya hiç ulaşılamamıştır (backend kapalı, CORS, ağ).
  if (!err.response) return "Sunucuya ulaşılamadı.";

  switch (err.response.status) {
    case 401:
      return "Giriş yapmalısınız.";
    case 403:
      return "Bu etkinlik size ait değil.";
    case 404:
      return "Kayıt bulunamadı.";
    default: {
      const data = err.response.data as { error?: { message?: string } } | undefined;
      return data?.error?.message ?? "Beklenmeyen bir hata oluştu.";
    }
  }
}

// catch içinde durum koduna ulaşmak için: yanıt yoksa undefined.
export function getStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

export default client;
