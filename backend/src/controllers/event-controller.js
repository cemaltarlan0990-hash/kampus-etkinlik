import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// Client'ın değiştiremeyeceği alanlar (MongoDB ve timestamps yönetir;
// owner'ı token belirler, PATCH ile başkasına devredilemez).
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

// Aynı 404 tek yerde: getEventById, updateEvent, deleteEvent kullanır.
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// owner bir ObjectId, req.user.id bir metin: === ile doğrudan karşılaştırılırsa
// her zaman "farklı" çıkar. İkisini de metne çevirip karşılaştır.
function isOwner(event, userId) {
  return String(event.owner) === String(userId);
}

function forbidden(res) {
  return res.status(403).json({ error: { message: "You can only modify your own events" } });
}

// Etkinliği id ile bul. Biçimi bozuk id de, kaydı olmayan id de null → 404.
async function findEvent(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Event.findById(id);
}

// Schema kuralına uymayan veri (ValidationError) ya da çevrilemeyen değer
// (CastError, ör. PATCH'te "2026-12-20" tarihi) kullanıcı hatasıdır: 400.
function isBadInput(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// GET /events  ?search=  ?category=  (ikisi de isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = String(category);
    if (search) {
      // ( * ? gibi işaretler regex'i bozmasın: kaçır
      const guvenli = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; // büyük/küçük harf fark etmez
    }
    const events = await Event.find(filter).sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) { next(err); }
}

// GET /events/upcoming: bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event
      .find({ date: { $gte: todayStart() } })
      .sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) { next(err); }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    const event = await findEvent(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) { next(err); }
}

// POST /events (auth middleware'den geçmiş: req.user.id dolu)
export async function createEvent(req, res, next) {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body : {};
    // Önce body, SONRA owner: body'de sahte "owner" olsa bile token'daki kazanır.
    const event = await Event.create({ ...body, owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (isBadInput(err))
      return res.status(400).json({ error: { message: err.message } });
    next(err);
  }
}

// PATCH /events/:id: sadece gönderilen alanlar değişir.
// Sıra: bul → yoksa 404 → sahibi değilse 403 → body kontrolü (400) → güncelle.
// Önce bulup sonra soruyoruz: önce değiştirip sonra bakarsak iş işten geçmiş olur.
export async function updateEvent(req, res, next) {
  try {
    const event = await findEvent(req.params.id);
    if (!event) return notFound(res);
    if (!isOwner(event, req.user.id)) return forbidden(res);

    const body = req.body ?? {};
    if (typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }
    // set + save: setter'lar (parseDate, trim) ve schema kuralları (enum, min,
    // maxlength) çalışır; save güncellenmiş kaydı döndürür.
    event.set(body);
    await event.save();
    res.json(event);
  } catch (err) {
    if (isBadInput(err))
      return res.status(400).json({ error: { message: err.message } });
    next(err);
  }
}

// DELETE /events/:id: 204, gövde yok. Sıra update ile aynı: 404 → 403 → sil.
export async function deleteEvent(req, res, next) {
  try {
    const event = await findEvent(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya düşer
    if (!isOwner(event, req.user.id)) return forbidden(res);
    await event.deleteOne();
    res.status(204).end(); // 204'ün gövdesi olmaz: res.json yazma
  } catch (err) { next(err); }
}
