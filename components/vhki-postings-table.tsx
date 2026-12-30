'use client'

import RecruitmentPostingsTable, { type RecruitmentPosting } from '@/components/recruitment-postings-table'
import { MERKEZI_ATAMA_TERMS, buildMerkeziCategoryPosting } from '@/lib/merkezi-atama-data'

export type VhkiPosting = RecruitmentPosting

const MERKEZI_VHKI_POSTINGS: VhkiPosting[] = MERKEZI_ATAMA_TERMS.flatMap((term) => {
  const posting = buildMerkeziCategoryPosting(term, {
    key: 'vhki',
    tur: 'VHKİ · 3249 · Merkezi Yerleştirme',
    matcher: (row) => row.unvan === 'VHKİ',
    notlarSuffix: '3249 · Mülakatsız',
    detayIntro: '3249 nitelik kodlu VHKİ kadroları aşağıda listelenmiştir.',
  })
  return posting ? [posting] : []
})

export const VHKI_POSTINGS: VhkiPosting[] = [
  ...MERKEZI_VHKI_POSTINGS,
  {
    id: 'hsk-2026-vhki',
    kurum: 'Hâkimler ve Savcılar Kurulu (HSK)',
    logo: '/institution-logos/hsk.png',
    logoBg: '#1c3b57',
    logoText: 'HSK',
    sehir: 'Ankara · Genel Sekreterlik',
    donem: 'Açıktan Alım · 2026',
    tur: '9. Derece VHKİ · Lise / Ön Lisans / Lisans',
    tarih: '14 – 18 Aralık 2026',
    dateStart: '2026-12-14',
    dateEnd: '2026-12-18',
    kontenjan: 7,
    tabanPuan: null,
    notlar: 'KPSSP93 ≥ 70 · Klavye (90 kelime) · Sözlü sınav · 35 yaş altı',
    detay: 'Hâkimler ve Savcılar Kurulu Genel Sekreterliği bünyesinde 9. dereceli 7 Veri Hazırlama ve Kontrol İşletmeni (VHKİ) alınacaktır (ilanda ayrıca 1 İstatistikçi kadrosu bulunur). Bilgisayar Programcılığı gibi bilgisayar bölümlerinden mezun olanlar doğrudan diplomasıyla; diğer lise, ön lisans veya lisans mezunları ise MEB onaylı ya da kamu kurumu daktilo/bilgisayar sertifikasıyla başvurabilir. KPSSP3 (lisans), KPSSP93 (ön lisans) ve KPSSP94 (lise) adayları en az 70 puanla tek listede sıralanır; kadronun 5 katı (35 kişi) 09 Ocak 2027’de 3 dakikada yanlışsız en az 90 kelimelik klavye uygulama sınavına çağrılır. Başarılı olanlar 28 Ocak 2027’de sözlü sınava girer (KPSS %40 + Uygulama %40 + Sözlü %20).',
    sartlar: [
      'Bilgisayar bölümü mezuniyeti (veya MEB onaylı bilgisayar/daktilo sertifikası)',
      '2026 KPSSP93 / KPSSP3 / KPSSP94 en az 70 puan',
      '1 Ocak 1991 ve sonrası doğumlu olmak (36 yaşından gün almamış)',
      'Erkek adaylar için askerlikle ilişiği olmamak',
      'Barkodlu SGK Hizmet Dökümü & Nüfus Kayıt Örneği (e-Devlet)',
      '14 – 18 Aralık 2026 tarihlerinde Kariyer Kapısı başvurusu',
    ],
    basvuruUrl: 'https://www.hsk.gov.tr',
    pdfUrl: '/ilan-pdfleri/hsk-2026-vhki.pdf',
    updated: '29 Kasım 2026',
  },
]

export default function VhkiPostingsTable({ todayInTurkey }: { todayInTurkey: string }) {
  return (
    <RecruitmentPostingsTable
      todayInTurkey={todayInTurkey}
      postings={VHKI_POSTINGS}
      title="VHKİ İlanları"
      kicker="VERİ HAZIRLAMA VE KONTROL İŞLETMENİ · İLGİLİ ALAN"
      summary="Bilgisayar Programcılığı mezunları doğrudan diplomasıyla başvurabilir"
      lastChecked="28 Aralık 2026"
      storageKey="puanpusula:vhki-checklist"
    />
  )
}
