// fetchInstance başarısız yanıtı { success: false, statusCode, message } olarak döndürür,
// bağlantı hatasında ise fırlatır.
//
// İçerik gerçekten yoksa (4xx; zaman aşımı 408 ve hız sınırı 429 hariç) true döner, sayfa 404 verir.
// Sunucu hatası, zaman aşımı ve hız sınırında hata fırlatır. Böylece var olan bir yazı,
// backend geçici olarak yanıt veremediğinde 404 yerine app/[lang]/error.tsx sayfasını gösterir.
export function isMissing(res, what = "İçerik") {
  if (!res || res.success !== false) return false;
  const code = Number(res.statusCode);
  if (code >= 400 && code < 500 && code !== 408 && code !== 429) return true;
  throw new Error(`${what} alınamadı (HTTP ${code || "?"}): ${res.message || ""}`);
}
