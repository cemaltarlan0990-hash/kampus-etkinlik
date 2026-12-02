# Kampüs Etkinlikleri · Backend (Sprint 10)

Cemal Tarlan · 2211012055

Etkinlikleri JSON olarak veren Node + Express REST API. Veri MongoDB'de
(Atlas) duruyor: Mongoose ile `Event` ve `User` modelleri üzerinden okunur ve
yazılır. Sprint 9'da API tam CRUD oldu (PATCH, DELETE, `?search=`,
`/events/upcoming`). Sprint 10 ile kimlik ve yetki geldi: kullanıcı kaydolur,
giriş yapar, JWT token alır; etkinlik oluşturmak, değiştirmek ve silmek token
ister; bir etkinliği yalnızca sahibi (`owner`) değiştirebilir. Okuma (GET)
eskisi gibi serbesttir.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içinde MONGODB_URI'yi kendi bağlantı adresinle, JWT_SECRET'ı kendi
# rastgele değerinle değiştir (aşağıdaki komutla üretebilirsin)
npm run seed           # 1 seed kullanıcısı + 6 örnek etkinlik (2'si geçmiş tarihli)
npm run dev            # http://localhost:3000
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | `node --watch src/server.js`: dosya değişince sunucu yeniden başlar |
| `npm start` | `node src/server.js` |
| `npm run seed` | `events` ve `users` koleksiyonlarını boşaltır, bir seed kullanıcısı ve ona ait 6 örnek etkinlik yazar. Kaç kez çalışırsa çalışsın sonuç aynıdır. |
| `npm test` | `requests/kampus-api.json` (Sprint 10 collection) Newman ile çalışır. Sunucu açık olmalı. |
| `npm run test:sprint9` | Dersin Sprint 9 testi. GET'leri hâlâ geçer; POST/PATCH/DELETE adımları artık token istediği için 401 alır (beklenen). |

Sunucu açılırken önce `JWT_SECRET` ve `JWT_EXPIRES_IN` var mı diye bakar;
biri yoksa hata yazıp kapanır. Sonra veritabanına bağlanır ve portu dinler.

## Ortam değişkenleri

| Değişken | Örnek | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/Cluster0` | MongoDB bağlantı adresi; sondaki `/Cluster0` veritabanı adı |
| `JWT_SECRET` | (uzun rastgele değer) | Token'ları imzalayan gizli anahtar. Bilen herkes sahte token üretebilir. |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi. Süresi dolan token'la istek 401 alır. |

Rastgele bir secret üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

`.env` GitHub'a gitmez (`.gitignore`) ve git geçmişinde de yoktur
(`git log --all -- backend/.env` boş döner). Hangi değişkenlerin gerektiği
`.env.example` içinde, sahte değerlerle. Gerçek Atlas adresi ve `JWT_SECRET`
sadece `.env`'de durur. Kodda "secret yoksa şunu kullan" gibi yedek değer
yoktur; secret her yerde `process.env.JWT_SECRET` ile okunur.

## REST sözleşmesi

| Method | Endpoint | Token | Amaç | Başarılı | Hata |
|---|---|---|---|---|---|
| GET | `/health` | — | Sunucu ayakta mı | 200 | — |
| POST | `/auth/register` | — | Yeni kullanıcı (`name`, `email`, `password`) | 201 | 400, 409 |
| POST | `/auth/login` | — | Giriş, `{ token, user }` döner | 200 | 400, 401 |
| GET | `/auth/me` | ✔ | Token'ın sahibi | 200 | 401 |
| GET | `/events` | — | Liste, tarihe göre sıralı. `?search=` başlıkta arar, `?category=` filtreler | 200 | — |
| GET | `/events/upcoming` | — | Bugün ve sonrası, en yakın önce | 200 | — |
| GET | `/events/:id` | — | Tek etkinlik | 200 | 404 |
| POST | `/events` | ✔ | Yeni etkinlik; `owner` token'dan gelir | 201 | 400, 401 |
| PATCH | `/events/:id` | ✔ (sahibi) | Sadece gönderilen alanları güncelle | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | ✔ (sahibi) | Sil | 204 (gövde yok) | 401, 403, 404 |

Status kodları: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış
veri · 401 kimliksiz ("seni tanımıyorum") · 403 yetkisiz ("seni tanıyorum ama
bu senin değil") · 404 bulunamadı · 409 çakışma · 500 sunucu hatası.

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

### Kayıt · `POST /auth/register`

```json
// istek
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
// 201
{ "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", "createdAt": "…", "updatedAt": "…" }
```

- `name`, `email` ya da `password` eksikse **400**; parola 6 karakterden kısaysa **400**.
- Aynı e-posta ikinci kez **409**. E-posta küçük harfe çevrilip kırpılarak
  saklanır: `" Ayse@Ornek.com "` de aynı hesap sayılır → 409.
- Parola `bcryptjs` ile (maliyet 10) hash'lenir; veritabanında sadece
  `passwordHash` durur, düz parola hiç yazılmaz.
- `passwordHash` ve `__v` hiçbir yanıtta görünmez: `User` şemasının `toJSON`
  `transform`'u siler (register, login, /me hepsinde kendiliğinden).

### Giriş · `POST /auth/login`

```json
// istek
{ "email": "ayse@ornek.com", "password": "gizli123" }
// 200
{ "token": "eyJhbGciOi…", "user": { "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com" } }
```

- Olmayan e-posta da yanlış parola da aynı yanıtı verir:
  **401 · Invalid email or password**. Böylece kimin kayıtlı olduğu sızmaz.
- Parola `bcrypt.compare` ile karşılaştırılır (salt yüzünden `===` olmaz).
- Token `jwt.sign({ sub: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })`
  ile imzalanır. Payload'da sadece `sub` (kullanıcının `_id`'si), `iat`, `exp` var.

### Token'ı gönderme ve `GET /auth/me`

Korumalı isteklerde başlık:

```
Authorization: Bearer eyJhbGciOi…
```

`src/middleware/auth.js` her korumalı rotadan önce çalışır. Şu durumların
hepsi **401** döner, controller hiç çalışmaz:

- `Authorization` başlığı yok
- `Bearer ` öneki yok (çıplak token ya da küçük harf `bearer`)
- token bozuk / yarım (ör. son harfi değişmiş)
- başka bir secret'la imzalanmış (sahte)
- süresi dolmuş
- `alg: none` gibi imzasız token

Doğrulama `jwt.verify` ile yapılır (`decode` imzaya bakmaz). Başarılıysa
`req.user = { id: payload.sub }` olur. `/auth/me` bu id'nin kullanıcısını
döndürür; kullanıcı silinmişse **401**.

### Etkinlik sahipliği

- Her etkinliğin `owner` alanı var: `ObjectId`, `User`'a referans, zorunlu.
- `POST /events`'te `owner` body'den değil token'dan gelir:
  `{ ...body, owner: req.user.id }`. Body'ye başkasının id'si yazılsa da
  etkinliğin sahibi giriş yapan kullanıcı olur.
- PATCH ve DELETE'te sıra: etkinliği bul → yoksa **404** → sahibi değilse
  **403** → (PATCH) body kontrolü **400** → güncelle **200** / sil **204**.
- `owner` (ObjectId) ile `req.user.id` (metin) karşılaştırılmadan önce ikisi
  de metne çevrilir; yoksa sahibi bile 403 alırdı.
- PATCH'te `owner`, `_id`, `createdAt`, `updatedAt`, `__v` değiştirilemez:
  **400 · … cannot be changed**.
- Seed'deki 6 etkinliğin sahibi seed kullanıcısıdır; onları kimse
  değiştiremez (403). Seed kullanıcısının parolası her seed'de rastgele
  üretilir ve sadece hash'i saklanır.

### Sprint 9'dan kalan kurallar

- Biçimi geçersiz bir id (`/events/yok`) de, kaydı olmayan bir id de **404**.
- Tarih her yerde `"GG-AA-YYYY"`: `"15-10-2026"`. `"2026-10-15"` ya da
  `"31-02-2026"` POST'ta da PATCH'te de **400** döner.
- PATCH'te boş body (`{}`) **400 · Body is empty**.
- `?search=` büyük/küçük harf ayırmaz; `( * ?` gibi işaretler kaçırılır.
- Beklenmeyen hatalar **500 · Server error** döner, ayrıntı sadece terminalde
  kalır. Bozuk JSON body **400 · Invalid JSON body**. Eşleşmeyen her adres
  **404 · Route not found**.

### Etkinlik nesnesi

```json
{
  "_id": "6af57a006f13ad018f7b7a55",
  "title": "Arduino ile Akıllı Sera Atölyesi",
  "category": "Atölye",
  "capacity": 18,
  "date": "22-10-2026",
  "time": "10:30",
  "location": "Elektronik Laboratuvarı",
  "description": "...",
  "owner": "6b0fe18f4ac3ee9cb685b5fa",
  "createdAt": "2026-11-25T07:30:00.000Z",
  "updatedAt": "2026-11-25T07:30:00.000Z",
  "__v": 0
}
```

### Schema kuralları

`src/models/event-model.js`

| Alan | Kural |
|---|---|
| `title` | zorunlu, `trim`, 3–100 karakter |
| `category` | zorunlu, sadece `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | sayı, en az 0, varsayılan 0 |
| `date` | zorunlu. Veritabanında gerçek `Date`; API'de `GG-AA-YYYY` (`set: parseDate`, `get: formatDate`) |
| `time`, `location` | metin, varsayılan `""` |
| `description` | `trim`, en fazla 500 karakter |
| `owner` | zorunlu, `ObjectId`, `ref: "User"` |
| — | `timestamps: true`; `toJSON: { getters: true }`, `id: false` |

`src/models/user-model.js`

| Alan | Kural |
|---|---|
| `name` | zorunlu, `trim` |
| `email` | zorunlu, `unique`, `lowercase`, `trim` |
| `passwordHash` | zorunlu (bcrypt hash) |
| — | `timestamps: true`; `toJSON.transform` → `passwordHash` ve `__v` silinir |

## Klasörler

| Dosya | İşi |
|---|---|
| `src/app.js` | Express uygulaması, middleware (cors, json), `/auth` ve `/events` route'ları, 404 ve hata yakalayıcı |
| `src/server.js` | `.env`'i okur, `JWT_SECRET`/`JWT_EXPIRES_IN` yoksa durur, veritabanına bağlanır, portu dinler |
| `src/config/database.js` | `connectDatabase()`: MONGODB_URI ile bağlanır |
| `src/utils/date.js` | `parseDate`, `formatDate`, `todayStart` |
| `src/models/event-model.js` | `Event` schema ve modeli (+ `owner`) |
| `src/models/user-model.js` | `User` schema ve modeli, `toJSON` ile hash gizleme |
| `src/middleware/auth.js` | `auth`: `Authorization: Bearer` token'ını `jwt.verify` ile doğrular, `req.user = { id }` |
| `src/controllers/auth-controller.js` | `register`, `login`, `me` |
| `src/controllers/event-controller.js` | `getEvents`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent` (sahiplik kontrolü) |
| `src/routes/auth-routes.js` | `POST /register`, `POST /login`, `GET /me` (önce `auth`) |
| `src/routes/event-routes.js` | GET'ler serbest; POST, PATCH, DELETE önünde `auth` |
| `src/data/seed-events.js` | Seed için 6 örnek etkinlik |
| `src/seed.js` | `npm run seed`: etkinlik ve kullanıcıları temizler, seed kullanıcısı (hash'li rastgele parola) ve ona ait etkinlikleri yazar |
| `requests/kampus-api.json` | Postman collection (v2.1), Sprint 10: 36 istek, testleriyle |
| `requests/run-results.json` | Collection'ın son çalıştırma sonucu: 36 istek, 79 test, 0 hata |

## Test

Postman'de **Import** ile `requests/kampus-api.json` dosyasını açın. Önce
`npm run seed`, sonra `npm run dev` çalıştırın; collection'a sağ tık >
**Run collection** > **Run** (ya da ikinci terminalde `npm test`).

Hiçbir değeri elle girmeniz gerekmez: 01 her çalıştırmada yeni e-postalar
üretir (collection tekrar tekrar çalışır); login istekleri yanıttaki token'ı
`pm.collectionVariables.set` ile `tokenA` / `tokenB` değişkenlerine kaydeder,
korumalı isteklerin **Authorization** sekmesinde **Bearer Token** = `{{tokenA}}`
ya da `{{tokenB}}` seçilidir.

| # | İstek | Beklenen |
|---|---|---|
| 01–04 | GET `/health`, `/events`, `/events/upcoming`, `?search=` (token'sız) | 200 · her etkinlikte `owner` |
| 05 | POST `/auth/register` A | 201 · `passwordHash` yok |
| 06 | Aynı e-posta | 409 |
| 07 | Aynı e-posta büyük harf + boşluk | 409 |
| 08 | Eksik alan | 400 |
| 09 | 5 karakter parola | 400 |
| 10 | POST `/auth/register` B | 201 |
| 11–12 | POST `/auth/login` A ve B | 200 · `{ token, user }`, payload'da `sub` = `_id` |
| 13 | Yanlış parola | 401 |
| 14 | Olmayan e-posta | 401 · 13 ile aynı mesaj |
| 15 | GET `/auth/me` token'la | 200 · A |
| 16 | `/auth/me` token'sız | 401 |
| 17 | `/auth/me` son harfi değişmiş token | 401 |
| 18 | `/auth/me` `Bearer`'sız | 401 |
| 19 | `/auth/me` başka secret'la imzalı | 401 |
| 20 | `/auth/me` `alg: none` | 401 |
| 21 | POST `/events` token'sız | 401 |
| 22 | POST `/events` A, body'de `owner` = B | 201 · `owner` = A |
| 23 | POST `/events` A, eksik veri | 400 |
| 24–25 | B → A'nın etkinliğine PATCH / DELETE | 403 |
| 26–27 | Token'sız PATCH / DELETE | 401 |
| 28 | GET etkinlik | 200 · B'nin denemeleri hiçbir şeyi değiştirmemiş |
| 29 | A → PATCH `{ capacity: 55, date: "25-12-2026" }` | 200 · `owner` hâlâ A |
| 30 | A → PATCH `{ owner: B }` | 400 |
| 31–33 | A → PATCH `{}` / geçersiz kategori / `/events/yok` | 400 / 400 / 404 |
| 34 | A → seed etkinliğine PATCH | 403 |
| 35 | A → DELETE | 204 · gövde yok |
| 36 | Aynı DELETE bir daha | 404 |

Süresi dolmuş token Postman'de üretilemez (gerçek secret gerekir, o da
collection'a yazılmaz). Elle denemek için `.env`'de geçici olarak
`JWT_EXPIRES_IN=10s` yapıp sunucuyu yeniden başlatın, giriş yapın, 10 saniye
sonra `/auth/me` → **401**. Sonra değeri `1h`'e geri alın.
