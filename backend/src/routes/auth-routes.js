// "/" burada /auth demek; önek app.js'teki app.use("/auth", ...) ile verildi.
import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
// Birden fazla fonksiyon sırayla çalışır: önce auth, geçerse me.
router.get("/me", auth, me);

export default router;
