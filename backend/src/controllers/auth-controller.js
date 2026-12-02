import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// bcrypt maliyeti: büyüdükçe hash yavaşlar, parola tahmini zorlaşır.
const SALT_ROUNDS = 10;
// Kullanıcı yok ve parola yanlış AYNI mesajı verir: kimin kayıtlı olduğu sızmasın.
const INVALID_LOGIN = "Invalid email or password";

function fail(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// Metin değilse ya da boşluktan ibaretse "yok" say.
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const body = req.body ?? {};
    const name = text(body.name);
    const email = text(body.email).toLowerCase();
    const { password } = body;

    if (!name || !email || typeof password !== "string" || password === "") {
      return fail(res, 400, "name, email and password are required");
    }
    if (password.length < 6) {
      return fail(res, 400, "Password must be at least 6 characters");
    }
    if (await User.findOne({ email })) {
      return fail(res, 409, "Email is already registered");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS); // await: yoksa Promise yazılır
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    // İki istek aynı anda gelirse findOne ikisinde de boş döner; unique index yakalar.
    if (err.code === 11000) return fail(res, 409, "Email is already registered");
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const body = req.body ?? {};
    const email = text(body.email).toLowerCase();
    const { password } = body;

    if (!email || typeof password !== "string" || password === "") {
      return fail(res, 400, "email and password are required");
    }

    const user = await User.findOne({ email });
    if (!user) return fail(res, 401, INVALID_LOGIN);

    // Salt yüzünden her hash farklı: === değil, compare.
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return fail(res, 401, INVALID_LOGIN);

    // Payload herkesçe okunur: içinde sadece kullanıcının _id'si (sub) var.
    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    res.json({ token, user });
  } catch (err) { next(err); }
}

// GET /auth/me (önce auth middleware çalışır, req.user.id dolu gelir)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmiş: bu token artık kimseyi temsil etmiyor.
    if (!user) return fail(res, 401, "User no longer exists");
    res.json(user);
  } catch (err) { next(err); }
}
