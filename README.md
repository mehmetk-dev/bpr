# PuanPusula — Bilgisayar Programcılığı (KPSS 3249) İlan & Sıralama Takibi

2026 KPSS sonrası yayımlanan **3249 Bilgisayar Programcılığı**, **Büro Personeli** ve **VHKİ** kamu alım ilanlarını, kontenjanlarını, başvuru tarihlerini ve çok yıllı tahmini branş sıralamalarını tek ekranda takip eden web uygulaması.

## Özellikler
- **Üç ayrı ilan sekmesi:** `3249 Tekniker & Programcı`, `Büro Personeli İlanları` (İçişleri 357 il/ilçe dağılımı ve tercih listesi dahil) ve `VHKİ İlanları`
- **Resmî PDF görüntüleyici:** Masaüstünde modal, mobilde `/ilan-pdf` üzerinden hızlı PDF açma/indirme (`public/ilan-pdfleri/`)
- **Çok yıllı KPSS branş sıralaması karşılaştırması:** 2026, 2024 ve 2022 anonim puan–sıra verileriyle puan bazlı tahmini sıra hesaplama (2018 referansı dahil)
- **Başvuru kontrol listesi:** İlan bazlı şart ve evrak hazırlık takibi (`localStorage` kalıcılığı)

## Hızlı Erişim
- **Tüm İlanların Tam Listesi (GitHub arşivi):** [ILANLAR.md](./ILANLAR.md)
- **Geliştirici ve Yapay Zekâ Rehberi:** [AGENTS.md](./AGENTS.md)

## Yerelde Çalıştırma

```bash
pnpm install
pnpm dev
```

Üretim derlemesi için:

```bash
pnpm build
```
