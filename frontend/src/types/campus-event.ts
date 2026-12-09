// Kategori listesi backend'deki enum ile birebir aynı olmalı;
// başka bir değer gönderilirse backend 400 döner.
export const categories = ["Seminer", "Atölye", "Söyleşi", "Yarışma"] as const;

// Union type diziden türetilir: "Seminer" | "Atölye" | "Söyleşi" | "Yarışma"
export type Category = (typeof categories)[number];

// API'den gelen etkinlik. Vizedeki tipten üç farkı var:
// id yerine _id (MongoDB), yeni owner alanı, tarih GG-AA-YYYY.
export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY ("15-10-2026")
  time: string; // SS:DD
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
}

// Formun tuttuğu veri: _id ve owner yok (backend verir), input hep metin verdiği
// için kontenjan string, tarih kutunun biçiminde (YYYY-AA-GG), kategori seçilmemiş olabilir.
export interface EventFormData {
  title: string;
  category: Category | "";
  capacity: string;
  date: string; // YYYY-AA-GG
  time: string;
  location: string;
  description: string;
}

// API'ye gönderilen gövde: kontenjan sayı, tarih GG-AA-YYYY. owner YOK;
// sahibi backend token'dan kendisi belirler.
export interface EventPayload {
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY
  time: string;
  location: string;
  description: string;
}

// Her alana en fazla bir hata mesajı.
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
