import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

// Secret yoksa hiç açılma: unutulursa hemen fark edilsin.
// Koda yedek değer yazılmaz; secret sadece .env'den (process.env) gelir.
for (const key of ["JWT_SECRET", "JWT_EXPIRES_IN"]) {
  if (!process.env[key]) {
    console.error(`${key} tanımlı değil: .env dosyasına ekleyin (bkz. .env.example)`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3000;
try {
  await connectDatabase();
  app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
