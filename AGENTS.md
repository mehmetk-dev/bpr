# AGENTS.md — PuanPusula (KPSS 3249) Proje Rehberi

Bu dosya, projede çalışacak yapay zekâ ajanları ve geliştiriciler için mimari, veri kaynakları ve düzenleme kurallarını özetler.

## 1. Proje Özeti
**PuanPusula**, **Bilgisayar Programcılığı (KPSS 3249)** ve ilişkili ön lisans/VHKİ/Büro Personeli kamu alımlarını takip eden bir **Next.js 16 (App Router) + React 19 + TypeScript** uygulamasıdır.

- **Paket yöneticisi:** `pnpm` (`pnpm dev`, `pnpm build`, `pnpm start`)
- **Stil:** Tailwind CSS v4 + özel tasarım sistemi (`app/globals.css`, açık/koyu tema destekli)
- **İkonlar:** `lucide-react`

## 2. Dosya Yapısı ve Veri Kaynakları

| Dosya | Sorumluluk |
| :--- | :--- |
| `app/page.tsx` | Ana sayfa, üst istatistik kartları, sekme geçişi (`postings` / `icisleri` / `vhki`) ve **3249 Tekniker & Programcı (`POSTINGS`)** verisi + tablosu |
| `components/icisleri-buro-table.tsx` | **Büro Personeli İlanları (`BURO_POSTINGS`)** + İçişleri Bakanlığı 357 satırlık il/ilçe dağılımı, tercih sepeti ve CSV dışa aktarım |
| `lib/icisleri-buro-data.ts` | İçişleri 4/B Büro Personeli kadro ve Ek-2 sınav merkezi verileri |
| `components/vhki-postings-table.tsx` | **VHKİ İlanları (`VHKI_POSTINGS`)** tablosu, detay paneli ve kontrol listesi |
| `components/branch-ranking-dialog.tsx` | **Çok yıllı KPSS branş sıralaması karşılaştırma modalı** (2026 / 2024 / 2022 sekmeleri + 2018 referansı, hibrit doğrusal + log-doğrusal kestirim) |
| `lib/branch-ranking-data.ts` | Anonim KPSS P93 puan–sıra örnekleri (`BRANCH_RANKING_SAMPLES`, `BRANCH_RANKING_2024`, `BRANCH_RANKING_2022`, `BRANCH_RANKING_2018_BENCHMARK`) |
| `components/pdf-preview-dialog.tsx` | Masaüstü için resmî ilan PDF önizleme modalı |
| `app/ilan-pdf/page.tsx` | Mobil cihazlar için özel PDF görüntüleme/indirme sayfası (`/ilan-pdf?file=...&title=...`) |
| `public/ilan-pdfleri/` | Resmî ilan PDF dosyaları |
| `public/institution-logos/` | Kurum logoları (`.png`, `.svg`) |
| `ILANLAR.md` | Sitedeki tüm ilanların GitHub’da doğrudan okunabilir tam arşivi |

## 3. Yeni İlan Eklerken Dikkat Edilecekler

1. **Doğru sekmeyi seç:**
   - Doğrudan **3249 Tekniker / Programcı** alımıysa `app/page.tsx` içindeki `POSTINGS` dizisine ekle.
   - **Büro Personeli** alımıysa `components/icisleri-buro-table.tsx` içindeki `BURO_POSTINGS` dizisine ekle.
   - **VHKİ** alımıysa `components/vhki-postings-table.tsx` içindeki `VHKI_POSTINGS` dizisine ekle.
2. **Tarih formatı:** `dateStart` ve `dateEnd` alanlarını ISO (`YYYY-MM-DD`) olarak gir. Durum hesaplaması `Europe/Istanbul` saatine göre otomatik yapılır (`active`, `upcoming`, `expired`).
3. **Şartlar sütunu (`notlar`):** ` · ` ayracıyla kısa (2–3 kelimelik) maddeler hâlinde yaz (`app/page.tsx` ve `vhki-postings-table.tsx` bunları `<ul className="note-list">` ile madde işaretli listeler).
4. **PDF ve Logo:**
   - Resmî ilanı `public/ilan-pdfleri/<kurum-yil>.pdf` olarak kaydet ve `pdfUrl` alanına `/ilan-pdfleri/<dosya>.pdf` ver.
   - Kurum logosunu `public/institution-logos/` altına ekle (`next/image` ile render edilir).
5. **GitHub Arşivi (`ILANLAR.md`):** Yeni ilan eklendiğinde veya taban puan açıklandığında `ILANLAR.md` dosyasını da güncel tut.

## 4. Arayüz & Renk Kuralları (`app/globals.css`)

- **Durum renkleri:**
  - `row-active` (**Başvurular açık**): Yeşil
  - `row-upcoming` (**Yakında başlıyor**): Mavi
  - `row-expired` (**Süresi geçti**): Kırmızı
  - `.pending-badge` (**Bekleniyor** rozeti): Bulunduğu satırın durum rengiyle (yeşil/mavi/kırmızı) uyumlu çalışır.
- **Detay satırları:** Sayfa ilk açıldığında kapalı (`null`) gelmelidir; kullanıcı satıra tıkladığında açılır.
- **Branş sıralaması modalı:** Verilerin resmî ÖSYM sonucu değil, topluluk paylaşımlarına dayalı tahmini kestirim olduğu modalın üst kısmında belirtilir.

## 5. Doğrulama

Değişikliklerden sonra üretim derlemesini çalıştır:

```bash
pnpm build
```
