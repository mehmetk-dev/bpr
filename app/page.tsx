'use client'

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Search, Sun, Moon, ChevronDown, MapPin, CalendarDays, Users, ArrowUpRight, SlidersHorizontal, GraduationCap, Building2, Clock3, Check, ChevronRight, TrendingUp, X, ExternalLink, CheckSquare, Square, FileSpreadsheet, FileDown, Keyboard, Shield, List, Landmark } from 'lucide-react'
import BranchRankingDialog from '@/components/branch-ranking-dialog'
import IcisleriBuroTable, { BURO_POSTINGS } from '@/components/icisleri-buro-table'
import VhkiPostingsTable, { VHKI_POSTINGS } from '@/components/vhki-postings-table'
import ZabitaPostingsTable, { ZABITA_POSTINGS } from '@/components/zabita-postings-table'
import MerkeziAtamaTable from '@/components/merkezi-atama-table'
import RecruitmentPostingsTable, { OralExamLocations, OralExamScoreRow, PostingLocations, PostingScoreCell, type RecruitmentPosting } from '@/components/recruitment-postings-table'
import PdfPreviewDialog from '@/components/pdf-preview-dialog'
import TablePagination, { useTablePagination } from '@/components/table-pagination'
import { BRANCH_RANKING_SAMPLES } from '@/lib/branch-ranking-data'
import { MERKEZI_ATAMA_TERMS, buildMerkeziCategoryPosting } from '@/lib/merkezi-atama-data'

type Posting = {
  id: number | string
  kurum: string
  sehir: string
  logo?: string
  logoBg?: string
  logoText?: string
  logoVariant?: 'wordmark'
  aramaMetni?: string
  donem: string
  tur: string
  tarih: string
  dateStart: string
  dateEnd: string
  kontenjan: number
  tabanPuan: number | null
  tavanPuan?: number | null
  notlar: string
  detay: string
  sartlar: string[]
  gorevYerleri?: RecruitmentPosting['gorevYerleri']
  basvuruUrl: string
  pdfUrl?: string
  sozluSinav?: RecruitmentPosting['sozluSinav']
  updated: string
}

const GIB_COMPUTER_SCORES = [
  { yer: 'Ankara Merkez', puan: 93.95444 },
  { yer: 'Ağrı', puan: 89.19764 },
  { yer: 'İstanbul', puan: 92.72957 },
  { yer: 'Kırşehir', puan: 91.29619 },
  { yer: 'Konya', puan: 94.07811 },
  { yer: 'Ordu', puan: 91.05454 },
  { yer: 'Sinop', puan: 91.03201 },
  { yer: 'Van', puan: 90.35176 },
]
const GIB_COMPUTER_LOCATIONS = GIB_COMPUTER_SCORES.map(({ yer }) => yer)

const GIB_COMPUTER_POSTING: Posting = {
  id: 5,
  kurum: 'Gelir İdaresi Başkanlığı',
  sehir: 'Ankara merkez + 7 il',
  logo: '/institution-logos/gib.svg',
  aramaMetni: GIB_COMPUTER_LOCATIONS.join(' '),
  donem: 'Açıktan Alım · 2026',
  tur: '4/B Sözleşmeli Tekniker · Bilgisayar',
  tarih: '2 – 9 Aralık 2026',
  dateStart: '2026-12-02',
  dateEnd: '2026-12-09',
  kontenjan: GIB_COMPUTER_LOCATIONS.length,
  tabanPuan: Math.min(...GIB_COMPUTER_SCORES.map(({ puan }) => puan)),
  notlar: 'KPSSP93 ≥ 70 · 35 yaş altı · Sözlü sınav',
  detay: '8 Bilgisayar Teknikeri alınacak. Başvurular 9 Aralık 2026 saat 17.00’de sona erdi.',
  sartlar: [
    'Bilgisayar Programcılığı, Bilgisayar Teknolojisi, Bilgisayar Destekli Tasarım ve Animasyon veya Bilgisayar Operatörlüğü ön lisans mezuniyeti',
    '2026 KPSS P93 en az 70 puan',
    '01.01.1991 ve sonrası doğumlu olmak (35 yaş altı)',
    'Kariyer Kapısı üzerinden en fazla 5 görev yeri tercihi',
  ],
  basvuruUrl: 'https://kariyerkapisi.gov.tr/IlanDetay?i=fbe6dbe7-e178-4680-8509-e91d11d9e505',
  pdfUrl: '/ilan-pdfleri/gib-2026.pdf',
  sozluSinav: {
    pdfUrl: '/ilan-pdfleri/gib-2026-sozlu-sinav.pdf',
    schedule: 'Her görev yerine 3 aday çağrıldı. Sınav 23 Aralık 2026 saat 09.00’da GİB Eğitim Merkezi’nde (Yenimahalle, Ankara).',
    puanlar: GIB_COMPUTER_SCORES,
  },
  updated: '11 Aralık 2026',
}

const MERKEZI_TEKNIKER_POSTINGS: Posting[] = MERKEZI_ATAMA_TERMS.flatMap((term) => {
  const posting = buildMerkeziCategoryPosting(term, {
    key: 'tekniker',
    tur: '3249 Tekniker · Merkezi Yerleştirme',
    matcher: (row) => row.unvan === 'Tekniker' && row.category === '3249',
    notlarSuffix: '3249 · Mülakatsız',
    detayIntro: '3249 nitelik kodlu Tekniker kadroları aşağıda listelenmiştir.',
  })
  return posting ? [posting] : []
})

const POSTINGS: Posting[] = [
  ...MERKEZI_TEKNIKER_POSTINGS,
  {
    id: 8,
    kurum: 'Konya Büyükşehir Belediye Başkanlığı',
    sehir: 'Konya · Meram (Konevi Ek Hizmet Binası)',
    logo: '/institution-logos/konya-buyuksehir.png',
    logoText: 'KB',
    aramaMetni: 'Konya Büyükşehir Belediyesi 146 memur 7. derece TH Bilgisayar Programlama Bilgisayar Teknolojisi ve Programlama memuralim.konya.bel.tr',
    donem: 'Açıktan Alım · 2027',
    tur: '7. Derece Tekniker · Bilgisayar (TH)',
    tarih: '9 – 11 Şubat 2027',
    dateStart: '2027-02-09',
    dateEnd: '2027-02-11',
    kontenjan: 1,
    tabanPuan: null,
    notlar: 'KPSS P93 ≥ 70 · En az B ehliyet · 5 katı sözlü · Tek kadro başvurusu',
    detay: 'İlanda toplam 146 memur kadrosu yer almakta olup 3249 kapsamındaki tek kadro 16. sıradaki 7. derece Tekniker (TH sınıfı, 1 kişi) pozisyonudur. Başvurular 9–11 Şubat 2027 tarihleri arasında https://memuralim.konya.bel.tr/ adresinden elektronik ortamda alınır; adaylar şartlarını sağladığı yalnızca bir kadroya başvurabilir. Kadro sayısının 5 katı aday 18 Şubat 2027’de www.konya.bel.tr adresinde ilan edilir. Sözlü sınav 23 Mart 2027 saat 08.30’da Konya Büyükşehir Belediyesi Konevi Ek Hizmet Binası Toplantı Salonu’nda (Konevi Mah. Millet Cad. No:14, Meram/KONYA) yapılır; başarı puanı KPSS ve sözlü sınav ortalamasıdır (sözlüden en az 60 şartı). Elektronik başvuruda fotokopisi gönderilen belgelerin aslı sınav tarihine kadar ibraz edilmelidir.',
    sartlar: [
      'Bilgisayar Programcılığı, Bilgisayar Programlama, Bilgisayar Teknolojisi veya Bilgisayar Teknolojisi ve Programlama ön lisans mezuniyeti',
      '2026 KPSS P93 en az 70 puan ve doğrulama kodlu ÖSYM sonuç belgesi',
      'En az (B) sınıfı sürücü belgesi (fotokopi, noter onaylı veya barkodlu/kare kodlu geçici belge)',
      'Kimlik fotokopisi, mezuniyet belgesi (e-Devlet barkodlu / noter / asıl) ve son 6 ayda çekilmiş 2 biyometrik fotoğraf',
      'İmzalı başvuru formu ve hangi kadroya başvuracağına dair dilekçe (yalnızca 1 kadro)',
      '9 – 11 Şubat 2027 tarihlerinde memuralim.konya.bel.tr üzerinden elektronik başvuru',
      'Fotokopisi gönderilen belgelerin aslını 23 Mart 2027 sınav tarihine kadar ibraz etmek',
    ],
    basvuruUrl: 'https://memuralim.konya.bel.tr/',
    pdfUrl: '/ilan-pdfleri/konya-bb-2027.pdf',
    updated: '30 Aralık 2026',
  },
  {
    id: 7,
    kurum: 'Uşak Üniversitesi',
    sehir: 'Uşak · Üniversite Yerleşkeleri',
    logo: '/institution-logos/usak-universitesi.png',
    logoText: 'UÜ',
    aramaMetni: 'Uşak Üniversitesi Rektörlüğü SP2026-10 Siber Güvenlik Bilişim Güvenliği Büyük Veri Bilgisayar Teknolojisi Arka-Yüz Yazılım Geliştirme',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Tekniker · SP2026-10',
    tarih: '28 Aralık 2026 – 11 Ocak 2027',
    dateStart: '2026-12-28',
    dateEnd: '2027-01-11',
    kontenjan: 2,
    tabanPuan: null,
    notlar: 'KPSS P93 ≥ 70 · Mülakatsız · Tek kadro başvurusu · Vardiyalı/araziye uygun',
    detay: 'SP2026-10 ilan numaralı Tekniker pozisyonu için 2 sözleşmeli personel alınacaktır (ilanda toplam 15 pozisyon yer almakta olup 3249 kapsamındaki tek kadro SP2026-10’dur). Yazılı ve/veya sözlü sınav yapılmaksızın 2026 KPSS P93 puan sıralaması esas alınarak yerleştirme yapılır ve asıl sayısının 3 katı kadar yedek aday belirlenir. Başvurular 28 Aralık 2026 saat 09.00 – 11 Ocak 2027 saat 13.00 arasında e-Devlet Kariyer Kapısı üzerinden alınır; adaylar ilan edilen kadrolardan yalnızca birine başvurabilir. Duyurular www.personel.usak.edu.tr adresinden yayımlanacaktır.',
    sartlar: [
      'Bilgisayar Programcılığı, Siber Güvenlik Analistliği ve Operatörlüğü, Bilişim Güvenliği Teknolojisi, Büyük Veri Analistliği, Bilgisayar Teknolojisi veya Arka-Yüz Yazılım Geliştirme ön lisans mezuniyeti',
      '2026 KPSS P93 en az 70 puan',
      'İlan edilen kadrolardan yalnızca birine başvuru (birden fazla başvuru geçersiz sayılır)',
      'Seyahat, arazi, il/ilçe yerleşkeleri, mesai dışı ve vardiyalı çalışmaya engel bulunmamak',
      '657 sayılı DMK 48. madde şartları ve olumlu arşiv araştırması (7315 sayılı Kanun)',
      'e-Devlet Kariyer Kapısı üzerinden 11 Ocak 2027 saat 13.00’e kadar online başvuru',
    ],
    basvuruUrl: 'https://kariyerkapisi.gov.tr/IlanDetay?i=f1658061-583e-4ea2-afbd-03bf72ae4ed2',
    pdfUrl: '/ilan-pdfleri/usak-2026.pdf',
    updated: '28 Aralık 2026',
  },
  {
    id: 6,
    kurum: 'Doğa Koruma ve Milli Parklar Genel Müdürlüğü',
    sehir: 'Ankara · Merkez Teşkilatı',
    logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Republic_of_Turkey_General_Directorate_of_Nature_Conservation_and_National_Parks_logo.svg/250px-Republic_of_Turkey_General_Directorate_of_Nature_Conservation_and_National_Parks_logo.svg.png',
    logoText: 'DKMP',
    aramaMetni: 'DKMP Tarım ve Orman Bakanlığı',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Tekniker · Bilgisayar',
    tarih: '4 – 13 Aralık 2026',
    dateStart: '2026-12-04',
    dateEnd: '2026-12-13',
    kontenjan: 1,
    tabanPuan: null,
    notlar: 'KPSS P93 ≥ 70 · Mülakatsız · Sağlık beyanı',
    detay: 'Ankara Merkez Teşkilatına 1 Bilgisayar Teknikeri alınacak. Başvuru Kariyer Kapısı üzerinden 13 Aralık 2026 saat 23.59’a kadar yapılabilir. Yerleştirme 2026 KPSS P93 sıralamasıyla yapılır.',
    sartlar: [
      'Bilgisayar Programcılığı, ilanda sayılan ilgili ön lisans programlarından biri veya YÖK onaylı dengi',
      '2026 KPSS P93 en az 70 puan',
      'Görevi yapmaya engel sağlık sorunu bulunmaması ve sağlık beyan formunun PDF olarak yüklenmesi',
    ],
    basvuruUrl: 'https://kariyerkapisi.gov.tr/IlanDetay?i=5f3773b0-4c3d-403d-9194-f5878d185959',
    pdfUrl: '/ilan-pdfleri/dogakoruma-2026.pdf',
    updated: '11 Aralık 2026',
  },
  {
    id: 1,
    kurum: 'Marmara Üniversitesi',
    sehir: 'İstanbul / Göztepe Yerleşkesi',
    logo: '/institution-logos/marmara-universitesi.png',
    logoVariant: 'wordmark',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Tekniker · T02',
    tarih: '6 – 20 Kasım 2026',
    dateStart: '2026-11-06',
    dateEnd: '2026-11-20',
    kontenjan: 4,
    tabanPuan: 83.55933,
    tavanPuan: 91.98956,
    notlar: 'Örgün lisans yok · Askerlik şartı · Sözlüye çağrı · Şahsen teslim',
    detay: 'T02 kodlu Tekniker pozisyonu için 4 kişi alınacaktır. Bilgisayar Programcılığı ve ilanda belirtilen diğer ilgili önlisans programlarından mezuniyet şartı aranır. Son başvuru tarihinde 30 yaşını doldurmamış olmak ve örgün lisans öğrencisi olmamak gerekir; örgün lisans öğrencisi olan adaylar kabul edilmez. Erkek adaylar için askerlik şartı: askerlikle ilişiği bulunmamak (tamamlanmış veya muaf olmak). Başvuru Kariyer Kapısı üzerinden yapılmalı; Aday Başvuru Bilgileri belgesi ve istenen evraklar başvuru süresi içinde Marmara Üniversitesi Göztepe Yerleşkesi Personel Daire Başkanlığına şahsen teslim edilmelidir. Sözlü sınav 17 Aralık 2026 saat 14.00’te yapılacak; kontenjanın 3 katı olan 12 aday KPSS P93 91,98956 tavan ve 83,55933 taban puanla sözlü sınava çağrıldı.',
    sartlar: [
      'Bilgisayar Programcılığı / ilgili ön lisans mezuniyeti',
      'Son başvuru tarihinde 30 yaşını doldurmamış olmak',
      'Örgün lisans öğrencisi olmamak',
      'Erkek adaylar için askerlikle ilişiği bulunmamak',
      'Kariyer Kapısı başvurusu + Göztepe Personel Daire Bşk. şahsen evrak teslimi',
    ],
    basvuruUrl: 'https://pdb.marmara.edu.tr/notice/universitemiz-sozlesmeli-personel-alimi-1',
    pdfUrl: '/ilan-pdfleri/marmara-2026.pdf',
    updated: '15 Aralık 2026',
  },
  {
    id: 3,
    kurum: 'Sayıştay Başkanlığı',
    sehir: 'Başkanlık · e-Devlet başvurusu',
    logo: '/institution-logos/sayistay.png',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Programcı · Ön lisans',
    tarih: '11 – 25 Kasım 2026',
    dateStart: '2026-11-11',
    dateEnd: '2026-11-25',
    kontenjan: 4,
    tabanPuan: null,
    notlar: 'YDS ≥ D (60) · 2+ yazılım dili',
    detay: 'Ön lisans mezunları için 4 sözleşmeli programcı pozisyonu. Bilgisayar Programcılığı ile ilgili ön lisans programlarından mezuniyet ve İngilizce YDS’den en az D düzeyi (veya denkliği kabul edilen uluslararası geçerli belge) zorunludur. En az iki programlama dilini bildiğini belgelemek gerekir; bunlardan biri güncel olmalıdır. Başvurular 11–25 Kasım 2026 tarihleri arasında yalnızca e-Devlet Kariyer Kapısı üzerinden alınır. Sözlü sınava, şartları sağlayan adaylar arasından kontenjanın 10 katı çağrılacaktır. Taban puan ve yerleştirme sonucu henüz açıklanmadı.',
    sartlar: [
      'Bilgisayar Programcılığı / ilgili ön lisans mezuniyeti',
      'İngilizce YDS en az D düzeyi (veya denk belge)',
      'En az 2 programlama dilini belgelemek (1 tanesi güncel)',
      'Yalnızca e-Devlet Kariyer Kapısı üzerinden başvuru',
    ],
    basvuruUrl: 'https://www.sayistay.gov.tr/duyuru/818-sozlesmeli-cozumleyici-ve-sozlesmeli-prog',
    pdfUrl: '/ilan-pdfleri/sayistay-2026.pdf',
    updated: '17 Kasım 2026',
  },
  {
    id: 4,
    kurum: 'Adli Tıp Kurumu Başkanlığı',
    sehir: 'Antalya Adli Tıp Grup Başkanlığı',
    logo: '/institution-logos/adli-tip-kurumu.png',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Tekniker · Bilgisayar',
    tarih: '30 Kasım – 6 Aralık 2026',
    dateStart: '2026-11-30',
    dateEnd: '2026-12-06',
    kontenjan: 1,
    tabanPuan: 94.80088,
    tavanPuan: 96.57076,
    notlar: 'KPSSP93 ≥ 70 · Sözlü sınav · Sözlüye çağrı',
    detay: 'Adli Tıp Kurumunun 2026-2 ilanı kapsamında Antalya Adli Tıp Grup Başkanlığında 1 Bilgisayar Teknikeri pozisyonu. Bilgisayar Programcılığı, Bilgisayar Programcılığı (İnternet), Bilgisayar Programlama, Bilgisayar Teknolojisi ve Programlama veya Web Teknolojileri ve Programlama ön lisans programlarından mezuniyet ve 2026 KPSS P93 en az 70 puan şartı aranır. Başvurular 30 Kasım–6 Aralık 2026 tarihleri arasında e-Devlet Kariyer Kapısı üzerinden alınır; şahsen veya posta ile başvuru kabul edilmez. Her aday yalnızca bir pozisyona başvurabilir. Kontenjanın 3 katı aday İstanbul merkez binasında yapılacak sözlü sınava çağrılır. Sözlü sınava çağrılan adaylar arasında KPSS P93 tavan puan 96,57076, taban puan 94,80088 olarak açıklandı.',
    sartlar: [
      'Bilgisayar Programcılığı / ilişkili ön lisans mezuniyeti',
      '2026 KPSS P93 en az 70 puan',
      'Yalnızca e-Devlet Kariyer Kapısı üzerinden başvuru (tek pozisyon)',
      'İstanbul merkez binasında sözlü sınav (3 katı aday)',
    ],
    basvuruUrl: 'https://kariyerkapisi.gov.tr/IlanDetay?i=dc97ce1e-dce0-408a-a785-682c4656435e',
    pdfUrl: '/ilan-pdfleri/adli-tip-2026-2.pdf',
    updated: '15 Aralık 2026',
  },
  GIB_COMPUTER_POSTING,
]

const tabs = [
  { id: 'all', label: 'Tümü' },
  { id: 'announced', label: 'Sonucu Açıklananlar' },
  { id: 'pending', label: 'Sonuç Bekleniyor' },
]

type PostingDateStatus = 'active' | 'upcoming' | 'expired'
type DateFilter = 'all' | PostingDateStatus

const CHECKLIST_STORAGE_KEY = 'puanpusula:checklist'
const THEME_STORAGE_KEY = 'puanpusula:theme'

const DATE_STATUS_ORDER: Record<PostingDateStatus, number> = {
  active: 0,
  upcoming: 1,
  expired: 2,
}

function getTodayInTurkey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function diffDaysIso(fromIso: string, toIso: string) {
  const fromUtc = Date.parse(`${fromIso}T00:00:00Z`)
  const toUtc = Date.parse(`${toIso}T00:00:00Z`)
  return Math.round((toUtc - fromUtc) / 86_400_000)
}

function getPostingDateStatus(posting: Pick<Posting, 'dateStart' | 'dateEnd'>, today: string): PostingDateStatus {
  if (posting.dateEnd < today) return 'expired'
  if (posting.dateStart > today) return 'upcoming'
  return 'active'
}

const MERKEZI_SUMMARY_POSTINGS: RecruitmentPosting[] = MERKEZI_ATAMA_TERMS.map((term) => {
  const c3249 = term.rows.filter((r) => r.category === '3249')
  const c3001Genel = term.rows.filter((r) => r.category === '3001-genel')
  const c3001Koruma = term.rows.filter((r) => r.category === '3001-koruma')
  const sum = (items: typeof term.rows) => items.reduce((acc, r) => acc + r.adet, 0)
  const totalQuota = sum(term.rows)
  const scores = term.rows.flatMap((r) => (r.tabanPuan === null ? [] : [r.tabanPuan]))
  return {
    id: `merkezi-${term.id}`,
    kurum: `ÖSYM Merkezi Atama · ${term.label}`,
    logo: '/institution-logos/osym.png',
    logoBg: '#14745e',
    logoText: 'ÖS',
    aramaMetni: term.rows.map((r) => `${r.kurum} ${r.il} ${r.unvan} ${r.osymKodu}`).join(' '),
    sehir: `${new Set(term.rows.map((r) => r.il)).size} il · ${term.rows.length} ÖSYM kodu`,
    donem: `Merkezi Yerleştirme · ${term.shortLabel}`,
    tur: '3249 & 3001 · Tablo-2 Ön Lisans',
    tarih: term.tarih,
    dateStart: term.dateStart,
    dateEnd: term.dateEnd,
    kontenjan: totalQuota,
    tabanPuan: scores.length ? Math.min(...scores) : null,
    notlar: `${sum(c3249)} kişi 3249 · ${sum(c3001Genel)} kişi 3001 Büro/Destek · ${sum(c3001Koruma)} kişi Koruma (kartlı) · Mülakatsız`,
    detay: `${term.title}. Tercihler ${term.tarih} (son gün saat ${term.sonSaat}) arasında ${term.basvuruUrl.replace('https://', '')} üzerinden en fazla ${term.maxTercih} tercih olarak yapılır. Detaylı kadro listesi, özel güvenlik kartı/ehliyet filtreleri ve tercih sepeti için üstteki “Merkezi Atamalar” sekmesini açabilirsin.`,
    sartlar: term.ozetNotlar,
    gorevYerleri: [
      { yer: `3249 Alan Kadroları (${c3249.length} ÖSYM kodu)`, kontenjan: sum(c3249) },
      { yer: `3001 Büro / Destek / Hizmetli (${c3001Genel.length} ÖSYM kodu)`, kontenjan: sum(c3001Genel) },
      { yer: `3001 Koruma ve Güvenlik · Kart Şartlı (${c3001Koruma.length} ÖSYM kodu)`, kontenjan: sum(c3001Koruma) },
    ],
    basvuruUrl: term.basvuruUrl,
    pdfUrl: '/ilan-pdfleri/kpss-2026-2-onlisans-sonuc.pdf',
    updated: term.updated,
  }
})

const ALL_POSTINGS: RecruitmentPosting[] = [
  ...MERKEZI_SUMMARY_POSTINGS,
  ...POSTINGS.filter((posting) => !String(posting.id).startsWith('merkezi-')).map((posting) => ({
    ...posting,
    id: `3249-${posting.id}`,
  })),
  ...BURO_POSTINGS.filter((posting) => !posting.id.startsWith('merkezi-')),
  ...VHKI_POSTINGS.filter((posting) => !posting.id.startsWith('merkezi-')),
  ...ZABITA_POSTINGS,
]

function compareApplications(a: RecruitmentPosting, b: RecruitmentPosting, today: string) {
  const aStatus = getPostingDateStatus(a, today)
  const bStatus = getPostingDateStatus(b, today)
  if (aStatus !== bStatus) return DATE_STATUS_ORDER[aStatus] - DATE_STATUS_ORDER[bStatus]
  if (aStatus === 'active') return a.dateEnd.localeCompare(b.dateEnd)
  if (aStatus === 'upcoming') return a.dateStart.localeCompare(b.dateStart)
  return b.dateEnd.localeCompare(a.dateEnd)
}

function getPostingStatusMeta(posting: Posting, today: string) {
  const status = getPostingDateStatus(posting, today)
  if (status === 'active') {
    const remaining = diffDaysIso(today, posting.dateEnd)
    return {
      status,
      rowClass: 'row-active',
      labelClass: 'status-label-active',
      label: remaining === 0 ? 'Başvurular açık · Bugün son gün' : `Başvurular açık · Son ${remaining} gün`,
    }
  }
  if (status === 'upcoming') {
    const untilStart = diffDaysIso(today, posting.dateStart)
    return {
      status,
      rowClass: 'row-upcoming',
      labelClass: 'status-label-upcoming',
      label: untilStart === 1 ? 'Yarın başlıyor' : `${untilStart} gün sonra başlıyor`,
    }
  }
  const daysAgo = diffDaysIso(posting.dateEnd, today)
  return {
    status,
    rowClass: 'row-expired',
    labelClass: 'expired-label',
    label: daysAgo === 1 ? 'Dün sona erdi' : `Süresi geçti · ${daysAgo} gün önce`,
  }
}

export default function Page() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [period, setPeriod] = useState('all')
  const [dark, setDark] = useState(true)
  const [expandedScoreId, setExpandedScoreId] = useState<number | string | null>(null)
  const [expanded, setExpanded] = useState<number | string | null>(null)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [branchRanksOpen, setBranchRanksOpen] = useState(false)
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null)
  const [activeWorkspace, setActiveWorkspace] = useState<'all' | 'postings' | 'merkezi' | 'icisleri' | 'vhki' | 'zabita'>('all')
  const [todayInTurkey, setTodayInTurkey] = useState(getTodayInTurkey)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const searchInputRef = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    try {
      if (window.localStorage.getItem(THEME_STORAGE_KEY) === 'light') setDark(false)
    } catch {
      // Keep the default theme when storage is unavailable.
    }
  }, [])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY)
      if (raw) setCheckedItems(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      // Ignore invalid localStorage payloads
    }
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTodayInTurkey(getTodayInTurkey())
    }, 60_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function openPostingPdf(title: string, url: string) {
    if (url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches) {
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    setPdfPreview({ title, url })
  }

  function toggleTheme() {
    const nextDark = !dark
    setDark(nextDark)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? 'dark' : 'light')
    } catch {
      // The theme still changes for the current page.
    }
  }

  function toggleChecklistItem(postingId: number | string, index: number) {
    const key = `${postingId}-${index}`
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const periods = Array.from(new Set(POSTINGS.map((posting) => posting.donem)))
  const sortedPostings = useMemo(
    () =>
      [...POSTINGS].sort((a, b) => {
        const aOrder = DATE_STATUS_ORDER[getPostingDateStatus(a, todayInTurkey)]
        const bOrder = DATE_STATUS_ORDER[getPostingDateStatus(b, todayInTurkey)]
        if (aOrder !== bOrder) return aOrder - bOrder
        return b.dateStart.localeCompare(a.dateStart)
      }),
    [todayInTurkey],
  )
  const allPostings = useMemo(
    () => [...ALL_POSTINGS].sort((a, b) => compareApplications(a, b, todayInTurkey)),
    [todayInTurkey],
  )
  const merkeziPostings = useMemo(
    () =>
      MERKEZI_ATAMA_TERMS.flatMap((term) =>
        term.rows.map((row) => ({ kontenjan: row.adet, tabanPuan: row.tabanPuan })),
      ),
    [],
  )
  const stats = useMemo(() => {
    const workspaces = {
      all: { postings: ALL_POSTINGS, updatedLabel: '30 Aralık', updatedDay: '2026 · Çarşamba', scopeLabel: 'Takip edilen tüm alımlar' },
      postings: { postings: POSTINGS, updatedLabel: '30 Aralık', updatedDay: '2026 · Çarşamba', scopeLabel: '3249 alan alımları' },
      merkezi: { postings: merkeziPostings, updatedLabel: '28 Aralık', updatedDay: '2026 · Pazartesi', scopeLabel: 'Merkezi atama (3249 + 3001)' },
      icisleri: { postings: BURO_POSTINGS, updatedLabel: '11 Aralık', updatedDay: '2026 · Cuma', scopeLabel: 'Büro personeli alımları' },
      vhki: { postings: VHKI_POSTINGS, updatedLabel: '29 Kasım', updatedDay: '2026 · Pazar', scopeLabel: 'VHKİ kadro alımları' },
      zabita: { postings: ZABITA_POSTINGS, updatedLabel: '18 Aralık', updatedDay: '2026 · Cuma', scopeLabel: 'Zabıta memuru alımları' },
    }
    const { postings: activeList, updatedLabel, updatedDay, scopeLabel } = workspaces[activeWorkspace]
    const scores = activeList.flatMap((posting) => (posting.tabanPuan === null ? [] : [posting.tabanPuan]))
    return {
      institutions: activeList.length,
      positions: activeList.reduce((sum, posting) => sum + posting.kontenjan, 0),
      lowest: scores.length ? Math.min(...scores) : null,
      updatedLabel,
      updatedDay,
      scopeLabel,
    }
  }, [activeWorkspace, merkeziPostings])

  const filtered = sortedPostings.filter((posting) => {
    const matchesQuery = `${posting.kurum} ${posting.sehir} ${posting.aramaMetni ?? ''}`.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))
    const matchesStatus = status === 'all' || (status === 'announced' ? posting.tabanPuan !== null : posting.tabanPuan === null)
    const matchesDateStatus = dateFilter === 'all' || getPostingDateStatus(posting, todayInTurkey) === dateFilter
    return matchesQuery && matchesStatus && matchesDateStatus && (period === 'all' || posting.donem === period)
  })
  const pagination = useTablePagination(filtered, JSON.stringify([activeWorkspace, query, status, dateFilter, period]))

  return (
    <main className={dark ? 'app-shell dark-mode' : 'app-shell'}>
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#top" aria-label="PuanPusula ana sayfa">
          <span className="brand-mark"><GraduationCap size={19} strokeWidth={2.2} /></span>
          <span>Puan<span className="brand-accent">Pusula</span></span>
        </a>
        <div className="topbar-right">
          <span className="live-indicator"><i /> 2026 KPSS sonrası ilan takibi</span>
          <span className="topbar-divider" />
          <button className="theme-toggle" onClick={toggleTheme} aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'}>
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>
      <BranchRankingDialog open={branchRanksOpen} onClose={() => setBranchRanksOpen(false)} />

      <section id="top" className="hero">
        <div className="eyebrow"><span className="eyebrow-icon"><Building2 size={13} /></span> KPSS TERCİH REHBERİ <span className="eyebrow-code">3249</span></div>
        <div className="hero-row">
          <div>
            <h1>Bilgisayar Programcılığı<br className="desktop-break" /> <span className="hero-muted">KPSS alım ve taban puan takibi</span></h1>
            <p className="hero-description">Bu sayfa, 2026 KPSS sınavından sonra yayımlanan kamu alım ilanlarını, kontenjanları ve taban puanlarını takip eder.</p>
            <div className="hero-actions">
              <button className="rank-launch-button" type="button" onClick={() => setBranchRanksOpen(true)} aria-haspopup="dialog">
                <TrendingUp size={16} />
                <span>Branş sıralamasını incele</span>
                <span className="rank-launch-count">{BRANCH_RANKING_SAMPLES.length} kayıt</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
          <div className="updated-chip"><span className="updated-dot" /> Son güncelleme <strong>30 Aralık 2026</strong></div>
        </div>

        <div className="stats-grid">
          <article className="stat-card"><div className="stat-top"><span className="stat-label">Toplam kurum / ilan</span><span className="stat-icon indigo"><Building2 size={17} /></span></div><div className="stat-value">{stats.institutions}<span className="stat-unit"> ilan</span></div><div className="stat-foot"><span className="trend-mark"><ArrowUpRight size={13} /></span> Takip edilen kurumlar</div></article>
          <article className="stat-card"><div className="stat-top"><span className="stat-label">Toplam kontenjan</span><span className="stat-icon blue"><Users size={17} /></span></div><div className="stat-value">{stats.positions}<span className="stat-unit"> kişi</span></div><div className="stat-foot">{stats.scopeLabel}</div></article>
          <article className="stat-card"><div className="stat-top"><span className="stat-label">En düşük taban puan</span><span className="stat-icon green"><ArrowUpRight size={17} /></span></div><div className="stat-value score-value">{stats.lowest === null ? '—' : stats.lowest.toFixed(2)}</div><div className="stat-foot"><span className="score-pip" /> {stats.lowest === null ? 'Henüz sonuç açıklanmadı' : 'Sonucu açıklanan ilanlar'}</div></article>
          <article className="stat-card"><div className="stat-top"><span className="stat-label">Son güncelleme</span><span className="stat-icon amber"><Clock3 size={17} /></span></div><div className="stat-value date-value">{stats.updatedLabel}</div><div className="stat-foot">{stats.updatedDay}</div></article>
        </div>
      </section>

      <div className="workspace-tabs-bar" role="tablist" aria-label="Görünüm seçimi">
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'all'}
          className={`workspace-tab ${activeWorkspace === 'all' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('all')}
        >
          <List size={14} />
          <span>Tümü</span>
          <span className="workspace-tab-badge">{ALL_POSTINGS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'postings'}
          className={`workspace-tab ${activeWorkspace === 'postings' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('postings')}
        >
          <Building2 size={14} />
          <span>3249<span className="workspace-label-detail"> Tekniker &amp; Programcı</span></span>
          <span className="workspace-tab-badge">{POSTINGS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'merkezi'}
          className={`workspace-tab ${activeWorkspace === 'merkezi' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('merkezi')}
        >
          <Landmark size={14} />
          <span>Merkezi Atamalar</span>
          <span className="workspace-tab-badge">{merkeziPostings.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'icisleri'}
          className={`workspace-tab ${activeWorkspace === 'icisleri' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('icisleri')}
        >
          <FileSpreadsheet size={14} />
          <span>Büro Personeli<span className="workspace-label-detail"> İlanları</span></span>
          <span className="workspace-tab-badge">{BURO_POSTINGS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'vhki'}
          className={`workspace-tab ${activeWorkspace === 'vhki' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('vhki')}
        >
          <Keyboard size={14} />
          <span>VHKİ<span className="workspace-label-detail"> İlanları</span></span>
          <span className="workspace-tab-badge">{VHKI_POSTINGS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeWorkspace === 'zabita'}
          className={`workspace-tab ${activeWorkspace === 'zabita' ? 'workspace-tab-active' : ''}`}
          onClick={() => setActiveWorkspace('zabita')}
        >
          <Shield size={14} />
          <span>Zabıta<span className="workspace-label-detail"> İlanları</span></span>
          <span className="workspace-tab-badge">{ZABITA_POSTINGS.length}</span>
        </button>
      </div>

      {activeWorkspace === 'all' ? (
        <RecruitmentPostingsTable
          todayInTurkey={todayInTurkey}
          postings={allPostings}
          title="Tüm İlanlar"
          lastChecked="30 Aralık 2026"
        />
      ) : activeWorkspace === 'merkezi' ? (
        <MerkeziAtamaTable todayInTurkey={todayInTurkey} />
      ) : activeWorkspace === 'icisleri' ? (
        <IcisleriBuroTable todayInTurkey={todayInTurkey} />
      ) : activeWorkspace === 'vhki' ? (
        <VhkiPostingsTable todayInTurkey={todayInTurkey} />
      ) : activeWorkspace === 'zabita' ? (
        <ZabitaPostingsTable todayInTurkey={todayInTurkey} />
      ) : (
        <section className="list-section" aria-label="3249 Tekniker ve Programcı ilan listesi">
        <div className="section-heading"><div><div className="section-kicker">3249 NİTELİK KODU · ALAN İLANLARI</div><h2>Tekniker &amp; Programcı İlanları</h2></div><span className="result-count"><span>{filtered.length}</span> ilan listeleniyor</span></div>
        <div className="filter-panel">
          <div className="filter-topline">
            <div className="tabs" role="tablist" aria-label="Sonuç durumuna göre filtrele">{tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={status === tab.id} className={`tab ${status === tab.id ? 'tab-active' : ''}`} onClick={() => setStatus(tab.id)}>{tab.label}{tab.id !== 'all' && <span className="tab-count">{POSTINGS.filter((p) => (p.tabanPuan === null) === (tab.id === 'pending')).length}</span>}</button>)}</div>
            <div className="filter-caption"><SlidersHorizontal size={14} /> Filtrele</div>
            <button
              type="button"
              className={`mobile-filter-toggle ${mobileFiltersOpen || query || dateFilter !== 'all' || period !== 'all' ? 'mobile-filter-toggle-active' : ''}`}
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              aria-label="Arama ve filtreleri aç veya kapat"
            >
              <SlidersHorizontal size={14} />
              {(query || dateFilter !== 'all' || period !== 'all') && <span className="mobile-filter-dot" />}
            </button>
          </div>
          <div className={`filter-controls ${mobileFiltersOpen ? 'filter-controls-open' : ''}`}>
            <label className="search-box">
              <Search size={16} />
              <span className="sr-only">Kurum veya şehir ara</span>
              <input ref={searchInputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kurum veya şehir ara..." />
              <kbd>⌘ K</kbd>
              {query && <button type="button" className="clear-search" onClick={() => setQuery('')} aria-label="Aramayı temizle"><X size={13} /></button>}
            </label>
            <label className="period-select">
              <Clock3 size={15} />
              <span className="sr-only">Başvuru durumu</span>
              <select value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)}>
                <option value="all">Tüm başvuru durumları</option>
                <option value="active">Başvurular açık</option>
                <option value="upcoming">Yakında başlıyor</option>
                <option value="expired">Süresi geçti</option>
              </select>
              <ChevronDown size={14} />
            </label>
            <label className="period-select">
              <CalendarDays size={15} />
              <span className="sr-only">Alım dönemi</span>
              <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                <option value="all">Tüm alım dönemleri</option>
                {periods.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
        </div>

        <div className="table-wrap" ref={pagination.tableRef}><table className="postings-table"><thead><tr><th>KURUM ADI</th><th>ALIM DÖNEMİ / TÜRÜ</th><th>İLAN / BAŞVURU TARİHİ</th><th>KONTENJAN</th><th>TABAN PUAN</th><th>ŞARTLAR</th><th>İLAN PDF</th><th><span className="sr-only">Detay</span></th></tr></thead><tbody>{pagination.rows.map((posting) => {
          const isExpanded = expanded === posting.id
          const exam = posting.sozluSinav
          const scoreExpanded = expandedScoreId === posting.id
          const scorePanelId = `3249-oral-exam-${posting.id}`
          const statusMeta = getPostingStatusMeta(posting, todayInTurkey)
          const doneCount = posting.sartlar.filter((_, idx) => Boolean(checkedItems[`${posting.id}-${idx}`])).length
          return (
            <Fragment key={posting.id}>
              <tr
                className={`posting-row ${isExpanded ? 'row-expanded' : ''} ${exam ? 'posting-row-with-score-menu' : ''} ${statusMeta.rowClass}`}
                onClick={() => setExpanded(isExpanded ? null : posting.id)}
              >
                <td><div className="institution-cell"><span className={`institution-logo ${posting.logoVariant === 'wordmark' ? 'institution-logo-wordmark' : ''}`} style={posting.logoBg ? { background: posting.logoBg, padding: '4px' } : undefined} aria-hidden="true">{posting.logo ? <Image src={posting.logo} alt="" width={posting.logoVariant === 'wordmark' ? 240 : 36} height={posting.logoVariant === 'wordmark' ? 75 : 36} /> : posting.logoText ?? posting.kurum.split(' ').filter(Boolean).slice(0, 2).map((word) => word[0]).join('')}</span><span className="institution-copy"><strong>{posting.kurum}</strong><span><MapPin size={12} />{posting.sehir}</span></span></div></td>
                <td><span className="period-name">{posting.donem}</span><span className="type-name">{posting.tur}</span></td>
                <td><div className="date-copy"><span className="date-cell"><CalendarDays size={14} />{posting.tarih}</span><span className={statusMeta.labelClass}>{statusMeta.label}</span></div></td>
                <td><span className="quota-badge">{posting.kontenjan} <small>kişi</small></span></td>
                <td>
                  <div className="score-cell-wrap">
                    <span className="mobile-cell-label">Taban puan</span>
                    <PostingScoreCell
                      tabanPuan={posting.tabanPuan}
                      tavanPuan={posting.tavanPuan}
                      exam={exam}
                      scoreExpanded={scoreExpanded}
                      scorePanelId={scorePanelId}
                      onToggle={() => setExpandedScoreId(scoreExpanded ? null : posting.id)}
                      onPdf={() => openPostingPdf(`${posting.kurum} · Sözlü sınava çağrı`, exam!.pdfUrl)}
                    />
                  </div>
                </td>
                <td>
                  <ul className="note-list">
                    {posting.sozluSinav && <li>Sözlüye çağrı tabanı</li>}
                    {posting.notlar.split(' · ').map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </td>
                <td>
                  <div className="pdf-cell-actions">
                    {posting.pdfUrl && (
                      <button
                        type="button"
                        className="table-icon-btn table-icon-pdf"
                        title="Resmî İlan PDF'ini aç / indir"
                        aria-label={`${posting.kurum} resmî PDF ilanı`}
                        onClick={(event) => {
                          event.stopPropagation()
                          openPostingPdf(posting.kurum, posting.pdfUrl!)
                        }}
                      >
                        <FileDown size={14} />
                        <span className="table-icon-label">PDF Aç</span>
                      </button>
                    )}
                    <a
                      className="table-icon-btn"
                      href={posting.basvuruUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Resmî duyuru sayfasına git"
                      aria-label={`${posting.kurum} resmî duyuru sayfası`}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <ExternalLink size={13} />
                      <span className="table-icon-label">Duyuru Sayfası</span>
                    </a>
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className="row-toggle"
                    onClick={(event) => {
                      event.stopPropagation()
                      setExpanded(isExpanded ? null : posting.id)
                    }}
                    aria-label={`${posting.kurum} ayrıntıları`}
                    aria-expanded={isExpanded}
                  >
                    <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
              {exam && <OralExamScoreRow exam={exam} panelId={scorePanelId} expanded={scoreExpanded} />}
              {isExpanded && (
                <tr className="detail-table-row">
                  <td colSpan={8}>
                    <div className={`detail-row${exam ? ' oral-exam-detail' : ''}`}>
                      <span className="detail-icon"><Check size={15} /></span>
                      <div className="detail-body">
                        <div className="detail-head">
                          <strong>{posting.kurum} hakkında</strong>
                          <div className="detail-head-actions">
                            {posting.pdfUrl && (
                              <button
                                type="button"
                                className="detail-apply-link detail-pdf-btn"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openPostingPdf(posting.kurum, posting.pdfUrl!)
                                }}
                              >
                                <FileDown size={12} />
                                <span>Resmî PDF İlanı</span>
                              </button>
                            )}
                            <a
                              className="detail-apply-link"
                              href={posting.basvuruUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <span>Resmî ilana git</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </div>
                        <p>{posting.detay}</p>
                        {posting.gorevYerleri && <PostingLocations locations={posting.gorevYerleri} />}
                        {exam && <OralExamLocations exam={exam} />}
                        <div className="detail-checklist" onClick={(event) => event.stopPropagation()}>
                          <div className="detail-checklist-header">
                            <span>{posting.sozluSinav ? 'Başvuru şartları' : 'Şart & Evrak Kontrol Listesi'}</span>
                            <span>{doneCount}/{posting.sartlar.length} hazır</span>
                          </div>
                          <div className="detail-checklist-items">
                            {posting.sartlar.map((item, idx) => {
                              const isChecked = Boolean(checkedItems[`${posting.id}-${idx}`])
                              return (
                                <button
                                  key={item}
                                  type="button"
                                  className={`checklist-item ${isChecked ? 'checklist-item-done' : ''}`}
                                  onClick={() => toggleChecklistItem(posting.id, idx)}
                                  aria-pressed={isChecked}
                                >
                                  {isChecked ? <CheckSquare size={14} /> : <Square size={14} />}
                                  <span>{item}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                        {exam && (
                          <section className="posting-detail-section">
                            <h3>Sözlü sınav</h3>
                            <p>{exam.schedule}</p>
                          </section>
                        )}
                        <p className="posting-updated">Son güncelleme · {posting.updated}</p>
                      </div>
                      <button type="button" onClick={() => setExpanded(null)} aria-label="Detayı kapat">
                        <X size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          )
        })}</tbody></table>
          {filtered.length === 0 && <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><strong>İlan bulunamadı</strong><span>Arama veya filtrelerinizi değiştirmeyi deneyin.</span><button type="button" onClick={() => { setQuery(''); setPeriod('all'); setStatus('all'); setDateFilter('all') }}>Filtreleri temizle</button></div>}
        </div>
        <TablePagination label="Tekniker ve programcı ilanı sayfaları" {...pagination.controls} />
        <div className="table-bottom"><span><span className="bottom-dot" /> Veriler düzenli olarak güncellenir</span><span>Son kontrol: 30 Aralık 2026</span></div>
      </section>
      )}

      <footer className="footer"><div className="footer-brand"><span className="footer-mark"><GraduationCap size={16} /></span><span>Puan<span className="brand-accent">Pusula</span></span><span className="footer-copy">· 3249 nitelik kodu</span></div><p>Bilgilendirme amaçlıdır. Resmî sonuçlar için ÖSYM ve ilgili kurum duyurularını kontrol ediniz.</p><a href="#top">Başa dön <ArrowUpRight size={13} /></a></footer>
      <PdfPreviewDialog
        open={Boolean(pdfPreview)}
        title={pdfPreview?.title ?? ''}
        pdfUrl={pdfPreview?.url ?? null}
        onClose={() => setPdfPreview(null)}
      />
    </main>
  )
}
