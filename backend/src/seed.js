import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();

// 1. Etkinlikleri VE kullanıcıları temizle: yoksa ikinci çalıştırmada
//    seed kullanıcısının e-postası unique hatası verir.
await Event.deleteMany({});
await User.deleteMany({});

// 2. Seed kullanıcısı. Parolasını kimsenin bilmesi gerekmiyor: her seferinde
//    rastgele üretilir, veritabanına sadece hash'i yazılır.
const owner = await User.create({
  name: "Kampüs Etkinlik Ekibi",
  email: "seed@kampus-etkinlik.local",
  passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
});

// 3-4. Bütün örnek etkinliklerin sahibi seed kullanıcısı.
const created = await Event.insertMany(
  seedEvents.map((event) => ({ ...event, owner: owner._id })),
);
console.log(`1 kullanıcı, ${created.length} etkinlik eklendi (owner: ${owner._id})`);
await mongoose.disconnect();
