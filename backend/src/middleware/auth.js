import mongoose from "mongoose";
import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Geçerli token → req.user = { id } ve next(). Değilse 401, controller hiç çalışmaz.
export function auth(req, res, next) {
  const header = req.headers.authorization;

  // Başlık yok ya da "Bearer " ile başlamıyor (çıplak token dahil) → 401
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authentication required");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) return unauthorized(res, "Authentication required");

  try {
    // decode DEĞİL verify: imzayı ve süreyi kontrol eder. Bozuk, başka secret'la
    // imzalanmış ya da süresi dolmuş token'da hata fırlatır.
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!mongoose.isValidObjectId(payload.sub)) {
      return unauthorized(res, "Invalid token");
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }
}
