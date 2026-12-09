import type { CampusEvent } from "../types/campus-event";

// API tarihi "GG-AA-YYYY" verir ve öyle bekler; <input type="date"> ise "YYYY-AA-GG" ister.
// İki küçük dönüştürücü: biri API → kutu, diğeri kutu → API.

// "15-10-2026" → "2026-10-15" (düzenleme formunu doldururken)
export function apiDateToInput(apiDate: string): string {
  const [gun, ay, yil] = apiDate.split("-");
  if (!gun || !ay || !yil) return "";
  return [yil, ay, gun].join("-");
}

// "2026-10-15" → "15-10-2026" (API'ye gönderirken)
export function inputDateToApi(inputDate: string): string {
  const [yil, ay, gun] = inputDate.split("-");
  if (!gun || !ay || !yil) return "";
  return [gun, ay, yil].join("-");
}

// <time dateTime="..."> için ISO biçimi: "2026-10-15T14:00"
export const toDateTime = (e: CampusEvent) =>
  e.time ? `${apiDateToInput(e.date)}T${e.time}` : apiDateToInput(e.date);

// "15-10-2026" + "14:00" → "15 Ekim 2026, 14:00"
export function formatDate(e: CampusEvent): string {
  const [yil, ay, gun] = apiDateToInput(e.date).split("-").map(Number);
  const text = new Date(yil, ay - 1, gun).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return e.time ? `${text}, ${e.time}` : text;
}
