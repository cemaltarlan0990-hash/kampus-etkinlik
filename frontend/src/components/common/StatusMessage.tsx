// Veri gösteren her sayfanın üç durumundan ikisi: yükleniyor ve hata.
// (Üçüncüsü "veri geldi"; onu sayfa kendisi çizer.)

export function Loading() {
  return (
    <p className="sonuc" role="status" aria-live="polite">
      Yükleniyor...
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="uyari-kutusu" role="alert">
      <p>{message}</p>
    </div>
  );
}
