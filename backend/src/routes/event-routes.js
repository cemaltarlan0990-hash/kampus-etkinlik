// Route: hangi adres hangi controller fonksiyonuna gider.
// "/" burada /events demek; önek app.js'teki app.use("/events", ...) ile verildi.
import { Router } from "express";
import {
  createEvent, deleteEvent, getEventById, getEvents,
  getUpcomingEvents, updateEvent,
} from "../controllers/event-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// Okuma serbest: GET'ler token istemez.
router.get("/", getEvents);
// Sabit adres /:id'den ÖNCE: yoksa "upcoming" bir id sanılır → 404.
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);
// Yazma korumalı: önce auth (token yoksa 401), sonra controller.
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
