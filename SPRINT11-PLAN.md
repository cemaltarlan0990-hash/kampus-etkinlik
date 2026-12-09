# Sprint 11 — Frontend ile Backend'i Bağlama

**Hedef:** Sahte veri (`src/data`) kalkar, arayüz kendi API'mizle konuşur: kayıt, giriş, etkinlik ekleme, düzenleme, silme.
**Puan:** 24 (her madde ya hep ya hiç) · **Teslim:** GitHub'a push.

---

## Değişmeyecek sözleşme (harfi harfine)

- **Sayfa adresleri aynı kalır:** `/events`, `/events/:id`, `/admin`, `/admin/new`, `/admin/:id/edit`, `/login`, `/register` (şu an hepsi `App.tsx`'te var ✔)
- **Form `id`'leri aynı kalır:** `title, category, date, time, location, capacity, description` ve `name, email, password` (şu an doğru ✔)
- **Ortam değişkenleri:** `frontend/.env` → `VITE_API_BASE_URL`, `backend/.env` → `CORS_ORIGIN`
- **Üç durum yazısı:** veri beklenirken `"Yükleniyor..."`, liste boşsa `"Henüz etkinlik yok."`, API'ye ulaşılamazsa hata mesajı (`role="alert"`), olmayan etkinlikte "bulunamadı" mesajı. Boş beyaz sayfa yok.
- **Oturum:** giriş yapınca ad her sayfada menüde görünür; "Çıkış" düğmesi adı kaldırır, token'ı siler.
- **Yetki:** giriş yapmayan ekleme sayfasını açarsa giriş sayfasına gider; Düzenle/Sil yalnızca sahibine görünür.
- **Yasaklar:** `fetch` yok (her istek Axios ile), kodda sabit `http://localhost:3000` yok, `?? "http://localhost:3000"` gibi yedek adres yok.

---

## Yapılacaklar

### Adım 0 — Kurulum (Axios + API adresi)
- [ ] `frontend` klasöründe `npm install axios`
- [ ] `frontend/.env` oluştur: `VITE_API_BASE_URL=http://localhost:3000`
- [ ] `frontend/.env.example` oluştur (aynı anahtar)
- [ ] `frontend/.gitignore`'a `.env` ekle (**şu an yok**, sadece `*.local` var)
- [ ] Vite'ı durdurup yeniden başlat

### Adım 1 — `src/api/client.ts` (ortak Axios istemcisi)
- [ ] `axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })` ile istemci oluştur, `export` et
- [ ] Request interceptor: `localStorage`'da token varsa `Authorization: Bearer <token>` ekle
- [ ] Hata mesajı yardımcısı (ör. `getErrorMessage(err)`):
  - yanıt yok (`!err.response`) → `"Sunucuya ulaşılamadı."`
  - 401 → `"Giriş yapmalısınız."`
  - 403 → `"Bu etkinlik size ait değil."`
  - 404 → `"Kayıt bulunamadı."`
  - diğerleri → backend'in `error.message` metni

### Adım 2 — `src/types` (tipleri API'ye uydur)
- [ ] `CampusEvent.id` → `_id` (tipte ve bütün kullanımlarda: `EventCard`, `EventDetail`, `EventList`, `AdminPage`, `EditEventPage`, `EventsContext`, `filter-events`)
- [ ] Yeni alan: `owner: string`
- [ ] Yeni tip: `User { _id, name, email }`
- [ ] `utils/format-date.ts`'e iki dönüştürücü:
  - API → kutu: `"15-10-2026"` → `"2026-10-15"` (düzenleme formunu doldururken)
  - kutu → API: `"2026-10-15"` → `"15-10-2026"` (API'ye gönderirken)
- [ ] Mevcut `formatDate` artık `GG-AA-YYYY` alacak → buna göre düzelt
- [ ] ⚠ **Kategori uyumsuzluğu:** frontend'de `"Futbol"` var, backend enum'unda yok (`Seminer, Atölye, Söyleşi, Yarışma`). Futbol seçilirse 400 döner → `Category` tipinden ve seçeneklerden çıkar
- [ ] ⚠ `categories` dizisi şu an `data/events.ts`'ten import ediliyor → `data` silinmeden önce `types/` ya da ayrı bir sabite taşı
- [ ] ⚠ Backend modelinde `image` alanı yok → afiş alanını kaldır ya da opsiyonel bırak (API'den gelmeyecek)

### Adım 3 — `api/event-service.ts` + `EventsContext`
- [ ] Servis: `getEvents(params?)`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent` — hepsi ortak istemciyi kullanır, `response.data` döndürür
- [ ] Component'ler Axios'u doğrudan çağırmaz, bu fonksiyonları çağırır
- [ ] `EventsContext`: başlangıç değeri `[]`; `loading` (başta `true`) ve `error` (başta boş) state'leri
- [ ] `useEffect(..., [])` içinde `getEvents` çağır; başarılıysa listeyi yaz, hatada `error`'a mesajı yaz, her iki durumda `loading=false`
- [ ] `loading` ve `error`'u context değerine ekle
- [ ] Liste sayfasında sıra: loading → "Yükleniyor...", error → mesaj, boş → "Henüz etkinlik yok.", değilse kartlar
- [ ] **Ana sayfa:** yaklaşanları `getUpcomingEvents` ile `/events/upcoming`'ten al (şu anki `sort().slice()` kaldırılır)
- [ ] **Arama/kategori:** değer değişince `getEvents({ search, category })` yeniden çağrılır → `/events?search=...&category=...`. Tarayıcıda `filter` ile süzme yok (`searchEvents`/`filterByCategory` kullanımı kalkar)
- [ ] `src/data` klasörünü sil

### Adım 4 — `EventDetailPage`
- [ ] `useParams` ile `id`'yi al
- [ ] Sayfanın kendi `event`, `loading`, `error` state'leri
- [ ] `useEffect(..., [id])` içinde `getEventById`
- [ ] Üç durum: "Yükleniyor..." / hata (404 → "bulunamadı") / detay bileşeni
- [ ] "Bu etkinliği güncelle" bağlantısı yalnızca sahibine görünsün (Adım 5'ten sonra)

### Adım 5 — `api/auth-service.ts` + `context/AuthContext.tsx`
- [ ] Servis: `register`, `login`, `getCurrentUser` (`GET /auth/me`)
- [ ] Context değeri: `user` (ya da `null`), `loading`, `login`, `logout`
- [ ] `login`: servisi çağır → `token`'ı `localStorage`'a yaz → `user`'ı state'e yaz (backend `{ token, user }` döndürüyor)
- [ ] `logout`: token'ı sil → `user = null`
- [ ] Açılışta (`useEffect`): token yoksa bir şey yapma; varsa `/auth/me`'ye sor, gelirse `user`'a yaz; 401 dönerse token'ı sil; sonunda `loading=false`
- [ ] `main.tsx`'te `AuthProvider` ile sar

### Adım 6 — `RegisterPage`, `LoginPage`
- [ ] Giriş: alan kontrolleri → `await login(...)` → başarılıysa `/admin`'e yönlendir → hatada formun üstünde mesaj
- [ ] Kayıt: alan kontrolleri → `register` → başarılıysa login yap ya da `/login`'e yönlendir → hatada mesaj
- [ ] Mesajlar: giriş 401 → `"E-posta ya da şifre hatalı."`, kayıt 409 → `"Bu e-posta zaten kayıtlı."`, yanıt yok → `"Sunucuya ulaşılamadı."`
- [ ] İstek sürerken buton `disabled` + yazı değişir ("Giriş yapılıyor..."); hatada tekrar açılır
- [ ] Hata olunca form temizlenmez

### Adım 7 — Navigation + korumalı sayfalar
- [ ] Menü `useAuth` ile karar verir:
  - giriş yok → Giriş, Kayıt
  - giriş var → Yönetim, kullanıcının adı, Çıkış düğmesi
- [ ] Çıkış: `logout()` + ana sayfaya yönlendir
- [ ] `ProtectedRoute` bileşeni: `loading` → "Yükleniyor...", `user` yok → `<Navigate to="/login" />`, var → `children`
- [ ] `App.tsx`'te `/admin`, `/admin/new`, `/admin/:id/edit` rotalarını bununla sar

### Adım 8 — Etkinlik ekleme (`EventsContext` + `EventForm`)
- [ ] `addEvent` async: form verisini gövdeye çevir (kontenjan → sayı, tarih → `GG-AA-YYYY`), **`owner` gönderme**
- [ ] `createEvent` ile gönder, **backend'in yanıtını** (içinde `_id` ve `owner` var) `setEvents(prev => [...prev, yeni])` ile ekle
- [ ] Sayfa `await addEvent(...)`; başarılıysa `/admin`; hatada form üstünde mesaj, kullanıcı sayfada kalır, yazılanlar silinmez
- [ ] Çift gönderim: istek sürerken buton `disabled` + "Gönderiliyor..."; hatada tekrar açılır
- [ ] `EventForm`'un `onSubmit`'i Promise döndürebilmeli; hata mesajını göstermek için `error`/`submitting` state'i

### Adım 9 — `AdminPage`, `EditEventPage` (düzenleme ve silme)
- [ ] Her satırda `event.owner === user._id` ise Düzenle ve Sil göster, değilse gösterme
- [ ] `EditEventPage`: adres elle yazılsa da aynı kontrol; sahibi değilse form yerine mesaj
- [ ] Düzenleme: formu doldururken tarihi kutu biçimine çevir → `updateEvent` (PATCH) → state'te eskisini backend'in döndürdüğüyle `map` ile değiştir
- [ ] Silme: `window.confirm` → `deleteEvent` → başarılıysa `filter` ile state'ten çıkar
- [ ] **Sıra: önce API, sonra state**
- [ ] 403 gelirse "Bu etkinlik size ait değil" mesajı

### Adım 10 — `backend/src/app.js` (CORS'u daralt)
- [ ] `backend/.env`'e `CORS_ORIGIN=http://localhost:5173` ekle (sonunda `/` yok; `localhost` ≠ `127.0.0.1`)
- [ ] `backend/.env.example`'a aynı anahtarı ekle
- [ ] `app.use(cors({ origin: process.env.CORS_ORIGIN }))` (şu an `cors()` ayarsız)
- [ ] Backend'i yeniden başlat

### Teslim
- [ ] `frontend` ve `backend` aynı repoda yan yana ✔ (zaten öyle)
- [ ] `/health` → `student: "2211012055"` ✔ (zaten doğru)
- [ ] `.env` dosyaları repoda değil, `.env.example` dosyaları var (geçmişte `.env` yok ✔)
- [ ] Temiz klon testi: repoyu başka klasöre klonla → iki klasörde `.env` oluştur + `npm install` → backend `npm run seed` ve `npm run dev`, frontend `npm run dev` hatasız
- [ ] `git push`

---

## Puanlama (24 puan)

**Ön şartlar** (sağlanmazsa puan yok): temiz klonda backend ve frontend açılıyor · `/health`'te doğru öğrenci no · repoda ve geçmişinde gizli bilgi yok · istekler Axios ile, `fetch` yok · API adresi yalnızca `VITE_API_BASE_URL`'den.

| # | Madde | Puan |
|---|---|---|
| 1 | Liste ve detay API'den geliyor; yükleniyor, boş liste, hata ve bulunamadı durumları görünüyor | 4 |
| 2 | Kayıt ve giriş arayüzden çalışıyor; aynı e-posta ve yanlış şifrede mesaj çıkıyor | 3 |
| 3 | Oturum: yenileyince korunuyor; çıkışta ad kayboluyor, token siliniyor | 3 |
| 4 | Ekleme: giriş yapmayan giriş sayfasına gidiyor; sahibi doğru; çift tıklama tek kayıt | 3 |
| 5 | Sahibi düzenliyor ve siliyor; liste yenilemeden güncelleniyor | 3 |
| 6 | Başkasının etkinliğinde Düzenle ve Sil düğmeleri yok | 3 |
| 7 | CORS yalnızca `CORS_ORIGIN` adresine izin veriyor | 2 |
| 8 | Ana sayfa yaklaşanları `/events/upcoming`'ten alıyor; arama ve kategori API'ye parametre olarak gidiyor | 3 |

---

## Sık yapılan hatalar

| Belirti | Sebep |
|---|---|
| Her şey `undefined` | `.env` değişkeni `VITE_` ile başlamıyor ya da Vite yeniden başlatılmadı (Adım 0) |
| Konsolda CORS hatası | `CORS_ORIGIN` yanlış ya da backend yeniden başlatılmadı (Adım 10) |
| İstek sonsuz tekrar ediyor | `useEffect`'te bağımlılık dizisi yok (Adım 3) |
| Liste boş ya da kartlar tıklanmıyor | `id` yerine `_id` kullanılmamış (Adım 2) |
| Ekleme 400 dönüyor | Tarih `GG-AA-YYYY`'ye çevrilmemiş ya da kontenjan metin gitmiş (Adım 8) — **bizde ayrıca "Futbol" kategorisi** |
| Ekleme 401 dönüyor | Interceptor token'ı eklemiyor ya da `"Bearer "` öneki eksik (Adım 1) |
| Yenileyince çıkış oluyor | Token yalnızca state'te ya da açılışta `/auth/me` sorulmuyor (Adım 5) |
| Yenileyince giriş sayfasına atıyor | Korumalı sayfa `loading`'i beklemiyor (Adım 7) |
| Yeni etkinlik F5'ten sonra görünüyor | API yanıtı state'e eklenmiyor (Adım 8) |

---

## ✅ Push etmeden önce — Kontrol listesi

### Veri ve oturum
- [ ] Etkinlik listesi ve detayı API'den geliyor; `src/data` klasörü silindi.
- [ ] Veri beklenirken "Yükleniyor", liste boşken "Henüz etkinlik yok" yazıyor.
- [ ] Backend kapalıyken sayfada hata mesajı görünüyor.
- [ ] Kayıt ve giriş formları çalışıyor; aynı e-posta ve yanlış şifrede mesaj çıkıyor.
- [ ] Giriş yapınca adım menüde görünüyor; sayfayı yenileyince kaybolmuyor.
- [ ] Çıkış düğmesi adımı kaldırıyor ve token'ı siliyor.
- [ ] Ana sayfadaki yaklaşan etkinlikler `/events/upcoming`'ten geliyor.
- [ ] Arama yapınca ve kategori seçince Network sekmesinde parametreli bir `/events` isteği görünüyor.

### Etkinlik işlemleri ve repo
- [ ] Giriş yapmadan ekleme sayfasını açınca giriş sayfası geliyor.
- [ ] Eklediğim etkinlik sayfayı yenilemeden listede görünüyor.
- [ ] Kaydet düğmesine iki kez basınca tek etkinlik oluşuyor.
- [ ] Kendi etkinliğimi düzenleyip silebiliyorum; liste hemen güncelleniyor.
- [ ] Başka kullanıcıyla girince onun etkinliklerinde Düzenle ve Sil düğmesi yok.
- [ ] Kodda `fetch` ve sabit API adresi yok; `.env` dosyaları repoda değil.
- [ ] Backend yalnızca `CORS_ORIGIN` adresine izin veriyor.

> **Denemek için:** backend'i durdurup sayfayı yenile (hata), olmayan bir kelime ara (boş), Network sekmesinde hızı "Slow 4G" yap (yükleniyor).
