'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import { ICISLERI_SCORES } from '@/lib/icisleri-scores'
import Image from 'next/image'
import { ArrowUpDown, Building2, CalendarDays, Check, CheckSquare, ChevronDown, ChevronRight, ChevronUp, Clock3, Compass, Download, ExternalLink, FileDown, FileSpreadsheet, Landmark, Mail, MapPin, Phone, Search, SlidersHorizontal, Square, Trash2, X } from 'lucide-react'
import { EXAM_CENTERS_EK2, ICISLERI_BURO_ROWS, ICISLERI_META, type IcisleriBuroRow, type IcisleriTeskilat } from '@/lib/icisleri-buro-data'
import PdfPreviewDialog from '@/components/pdf-preview-dialog'
import TablePagination, { useTablePagination } from '@/components/table-pagination'
import { PostingLocations, type RecruitmentPosting } from '@/components/recruitment-postings-table'

type SortKey = 'il' | 'birim' | 'gorevYeri' | 'sinavMerkezi' | 'kontenjan'
type SortDir = 'asc' | 'desc'
type SheetTab = IcisleriTeskilat | 'selected' | 'centers'

type BuroPosting = {
  id: string
  kurum: string
  logo?: string
  logoBg?: string
  logoText: string
  sehir: string
  donem: string
  tur: string
  tarih: string
  dateStart: string
  dateEnd: string
  kontenjan: number
  tabanPuan: number | null
  scores?: typeof ICISLERI_SCORES
  notlar: string
  detay?: string
  sartlar?: string[]
  basvuruUrl: string
  pdfUrl?: string
  updated?: string
  gorevYerleri?: RecruitmentPosting['gorevYerleri']
  aramaMetni?: string
  hasExcelBreakdown?: boolean
}

const TARIM_BURO_GOREV_YERLERI = [
  { yer: 'Ağrı İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Amasya İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Ardahan İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Artvin · Sarp Veteriner Sınır Kontrol Noktası Müdürlüğü', kontenjan: 1 },
  { yer: 'Balıkesir · Bandırma Koyunculuk Araştırma Enstitüsü Müdürlüğü', kontenjan: 1 },
  { yer: 'Erzincan İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Erzurum İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Hakkâri İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'İzmir · Bornova Veteriner Kontrol Enstitüsü Müdürlüğü', kontenjan: 1 },
  { yer: 'Manisa İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Niğde İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
  { yer: 'Şırnak Zirai Karantina Müdürlüğü', kontenjan: 2 },
  { yer: 'Tekirdağ İl Tarım ve Orman Müdürlüğü', kontenjan: 1 },
]

export const BURO_POSTINGS: BuroPosting[] = [
  {
    id: 'tarim-orman-2026-buro',
    kurum: 'Tarım ve Orman Bakanlığı',
    logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Tar%C4%B1m_ve_Orman_Bakanl%C4%B1%C4%9F%C4%B1_logo.svg/250px-Tar%C4%B1m_ve_Orman_Bakanl%C4%B1%C4%9F%C4%B1_logo.svg.png',
    logoText: 'TOB',
    sehir: 'Taşra · 13 görev yeri',
    aramaMetni: TARIM_BURO_GOREV_YERLERI.map(({ yer }) => yer).join(' '),
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Büro Personeli · Ön Lisans',
    tarih: '14 – 20 Aralık 2026',
    dateStart: '2026-12-14',
    dateEnd: '2026-12-20',
    kontenjan: TARIM_BURO_GOREV_YERLERI.reduce((toplam, yer) => toplam + yer.kontenjan, 0),
    tabanPuan: null,
    notlar: 'KPSS P93 ≥ 50 · 3249 dahil · KPSS sıralaması',
    detay: '12. alt ilan kapsamında taşra teşkilatına 14 Büro Personeli alınacak. Başvurular 20 Aralık 2026 saat 23.59’a kadar Kariyer Kapısı üzerinden yapılacak.',
    sartlar: [
      'Bilgisayar Programcılığı veya nitelik tablosunda belirtilen diğer ön lisans programlarından mezun olmak',
      '2026 KPSS P93 puanı en az 50 olmak',
      'Görevini yapmaya engel sağlık sorunu bulunmamak',
    ],
    gorevYerleri: TARIM_BURO_GOREV_YERLERI,
    basvuruUrl: 'https://kariyerkapisi.gov.tr/isealim',
    pdfUrl: 'https://kariyerkapisi.gov.tr/Ups/Evraklar/tob111226-nitelik.pdf#page=3',
    updated: '11 Aralık 2026',
  },
  {
    id: 'bartin-2026-04',
    kurum: 'Bartın Üniversitesi',
    logo: '/institution-logos/bartin-universitesi.png',
    logoBg: '#0d4c6b',
    logoText: 'BÜ',
    sehir: 'Bartın · Rektörlük',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Büro Personeli · Ön Lisans',
    tarih: '20 Kasım – 5 Aralık 2026',
    dateStart: '2026-11-20',
    dateEnd: '2026-12-05',
    kontenjan: 1,
    tabanPuan: null,
    notlar: 'Herhangi bir ön lisans · Mülakatsız (KPSSP93 ≥ 60) · Evraklar şahsen teslim',
    detay: 'Bartın Üniversitesi Rektörlüğü 2026-04 ilanı kapsamında 1 Büro Personeli alınacaktır. Herhangi bir ön lisans programından mezun, 01.01.1991 ve sonrası doğumlu adaylar 2026 KPSSP93 ≥ 60 puanıyla başvurabilir. Yazılı/sözlü sınav yapılmadan doğrudan KPSS puan sıralamasına göre yerleştirme yapılır. Kariyer Kapısı başvurusunun ardından “Aday Başvuru Bilgileri” belgesi en geç 08 Aralık 2026 saat 17.30’a kadar Personel Daire Başkanlığına şahsen veya noter onaylı vekâletle teslim edilmelidir (posta kabul edilmez). Ön değerlendirme 18 Aralık, nihai sonuç 29 Aralık 2026’da w3.bartin.edu.tr adresinde ilan edilir.',
    sartlar: [
      'Herhangi bir ön lisans programından mezuniyet',
      '2026 KPSSP93 en az 60 puan',
      '01.01.1991 ve sonrası doğumlu olmak',
      'Kariyer Kapısı başvurusu (05 Aralık 13:00’e kadar)',
      'Barkodlu SGK Hizmet Dökümü & Nüfus Kayıt Örneği yüklemek (e-Devlet)',
      'Aday Başvuru Bilgileri belgesini 08 Aralık 17:30’a kadar şahsen/vekâletle teslim',
    ],
    basvuruUrl: 'https://www.bartin.edu.tr/duyurular/sozlesmelipersonelalimilani202604.html',
    pdfUrl: '/ilan-pdfleri/bartin-2026-04.pdf',
    updated: '28 Kasım 2026',
  },
  {
    id: 'icisleri-2026',
    scores: ICISLERI_SCORES,
    kurum: 'T.C. İçişleri Bakanlığı',
    logo: '/institution-logos/icisleri.png',
    logoText: 'İB',
    sehir: 'Valilik (50) + 74 İl İlçeleri (307)',
    donem: 'Açıktan Alım · 2026',
    tur: '4/B Sözleşmeli Büro Personeli · Ön Lisans',
    tarih: ICISLERI_META.basvuruTarihi,
    dateStart: ICISLERI_META.dateStart,
    dateEnd: ICISLERI_META.dateEnd,
    kontenjan: ICISLERI_BURO_ROWS.reduce((sum, r) => sum + r.kontenjan, 0),
    tabanPuan: null,
    notlar: 'KPSS P93 ≥ 60 · 3249 dahil ilgili ön lisans · 4 katı sözlü · En fazla 30 tercih',
    basvuruUrl: ICISLERI_META.duyuruUrl,
    pdfUrl: '/ilan-pdfleri/icisleri-2026-4b.pdf',
    hasExcelBreakdown: true,
  },
]

const PREF_STORAGE_KEY = 'puanpusula:icisleri-tercihler'

function csvEscape(value: string | number) {
  const text = String(value).replace(/"/g, '""')
  return `"${text}"`
}

function diffDaysIso(fromIso: string, toIso: string) {
  const fromUtc = Date.parse(`${fromIso}T00:00:00Z`)
  const toUtc = Date.parse(`${toIso}T00:00:00Z`)
  return Math.round((toUtc - fromUtc) / 86_400_000)
}

function getBuroDateStatus(posting: BuroPosting, today: string) {
  if (posting.dateEnd < today) {
    const daysAgo = diffDaysIso(posting.dateEnd, today)
    return {
      rowClass: 'row-expired',
      labelClass: 'expired-label',
      label: daysAgo === 1 ? 'Dün sona erdi' : `Süresi geçti · ${daysAgo} gün önce`,
    }
  }
  if (posting.dateStart > today) {
    const untilStart = diffDaysIso(today, posting.dateStart)
    return {
      rowClass: 'row-upcoming',
      labelClass: 'status-label-upcoming',
      label: untilStart === 1 ? 'Yarın başlıyor' : `${untilStart} gün sonra başlıyor`,
    }
  }
  const remaining = diffDaysIso(today, posting.dateEnd)
  return {
    rowClass: 'row-active',
    labelClass: 'status-label-active',
    label: remaining === 0 ? 'Başvurular açık · Bugün son gün' : `Başvurular açık · Son ${remaining} gün`,
  }
}

const buroTabs = [
  { id: 'all', label: 'Tümü' },
  { id: 'announced', label: 'Sonucu Açıklananlar' },
  { id: 'pending', label: 'Sonuç Bekleniyor' },
] as const

type BuroDateFilter = 'all' | 'active' | 'upcoming' | 'expired'

const DATE_STATUS_ORDER: Record<'active' | 'upcoming' | 'expired', number> = {
  active: 0,
  upcoming: 1,
  expired: 2,
}

function getBuroDateStatusKey(posting: BuroPosting, today: string): 'active' | 'upcoming' | 'expired' {
  if (posting.dateEnd < today) return 'expired'
  if (posting.dateStart > today) return 'upcoming'
  return 'active'
}

function hasResult(posting: (typeof BURO_POSTINGS)[number]) {
  return posting.tabanPuan !== null || Boolean(posting.scores?.length)
}

function InterviewScores({ scores }: { scores: typeof ICISLERI_SCORES }) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLocaleLowerCase('tr-TR')
  const filtered = scores.filter(({ il, ilce, birim }) =>
    [il, ilce, birim].join(' ').toLocaleLowerCase('tr-TR').includes(term)
  )
  return (
    <section className="detail-row" style={{ display: 'block', whiteSpace: 'normal', textAlign: 'left' }}>
      <strong>Sözlü sınava çağrı taban puanları</strong>
      <p>Her kadro için kontenjanın dört katına giren son adayın KPSS puanı gösteriliyor.
        Liste, paylaşılan ekran görüntülerinden derlenen {scores.length} kadroyla sınırlıdır. Puanlar resmî olarak doğrulanmadı.</p>
      <label className="search-box" style={{ marginBlock: 10 }}>
        <Search size={15} />
        <input type="search" aria-label="İl, ilçe veya birim ara" placeholder="İl, ilçe veya birim ara"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div role="status">{filtered.length ? filtered.length + ' kadro' : 'Eşleşen kadro bulunamadı.'}</div>
      <ul style={{ maxHeight: '50vh', overflowY: 'auto', padding: 0, fontVariantNumeric: 'tabular-nums' }}>
        {filtered.map(({ il, ilce, birim, puan }) => (
          <li key={il + ilce + birim} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 4px', borderTop: '1px solid #87998e40' }}>
            <span><b>{il} · {ilce}</b><br />{birim}</span>
            <strong>{puan}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function IcisleriBuroTable({ todayInTurkey }: { todayInTurkey: string }) {
  const [buroQuery, setBuroQuery] = useState('')
  const [buroStatus, setBuroStatus] = useState<'all' | 'announced' | 'pending'>('all')
  const [buroDateFilter, setBuroDateFilter] = useState<BuroDateFilter>('all')
  const [buroPeriod, setBuroPeriod] = useState('all')
  const [mobileBuroFiltersOpen, setMobileBuroFiltersOpen] = useState(false)
  const [excelOpen, setExcelOpen] = useState(false)
  const [expandedBuroId, setExpandedBuroId] = useState<string | null>(null)
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null)
  const [buroChecklist, setBuroChecklist] = useState<Record<string, boolean>>({})
  const [activeTab, setActiveTab] = useState<SheetTab>('Valilik')
  const [query, setQuery] = useState('')
  const [ilFilter, setIlFilter] = useState('all')
  const [birimFilter, setBirimFilter] = useState('all')
  const [sinavFilter, setSinavFilter] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('il')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [limitNotice, setLimitNotice] = useState('')

  const onlySelected = activeTab === 'selected'
  const activeSheet: IcisleriTeskilat = activeTab === 'İlçe' ? 'İlçe' : 'Valilik'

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

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREF_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setSelectedIds(parsed.filter((x): x is string => typeof x === 'string'))
      }
    } catch {
      // Ignore invalid localStorage payloads
    }
  }, [])

  function persistSelected(next: string[]) {
    setSelectedIds(next)
    try {
      window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }

  function switchSheet(tab: SheetTab, keepSinavFilter = false) {
    setActiveTab(tab)
    setIlFilter('all')
    setBirimFilter('all')
    if (!keepSinavFilter) setSinavFilter('all')
    setQuery('')
  }

  function toggleRowSelection(id: string) {
    setLimitNotice('')
    if (selectedIds.includes(id)) {
      persistSelected(selectedIds.filter((item) => item !== id))
      return
    }
    if (selectedIds.length >= ICISLERI_META.maxTercih) {
      setLimitNotice(`En fazla ${ICISLERI_META.maxTercih} adet tercih seçebilirsiniz.`)
      return
    }
    persistSelected([...selectedIds, id])
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'kontenjan' ? 'desc' : 'asc')
    }
  }

  const sheetRows = useMemo(
    () => ICISLERI_BURO_ROWS.filter((row) => row.teskilat === activeSheet),
    [activeSheet],
  )

  const provinces = useMemo(() => {
    const counts = new Map<string, number>()
    for (const row of sheetRows) {
      counts.set(row.il, (counts.get(row.il) ?? 0) + row.kontenjan)
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], 'tr'))
  }, [sheetRows])

  const birimler = useMemo(() => Array.from(new Set(sheetRows.map((r) => r.birim))).sort((a, b) => a.localeCompare(b, 'tr')), [sheetRows])
  const sinavMerkezleri = useMemo(() => Array.from(new Set(sheetRows.map((r) => r.sinavMerkezi))).sort((a, b) => a.localeCompare(b, 'tr')), [sheetRows])

  const filteredRows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    const base = (onlySelected ? ICISLERI_BURO_ROWS : sheetRows).filter((row) => {
      if (onlySelected && !selectedIds.includes(row.id)) return false
      if (ilFilter !== 'all' && row.il !== ilFilter) return false
      if (birimFilter !== 'all' && row.birim !== birimFilter) return false
      if (sinavFilter !== 'all' && row.sinavMerkezi !== sinavFilter) return false
      if (!q) return true
      return `${row.il} ${row.birim} ${row.gorevYeri} ${row.sinavMerkezi} ${row.teskilat}`.toLocaleLowerCase('tr').includes(q)
    })

    return [...base].sort((a, b) => {
      if (sortKey === 'kontenjan') {
        const diff = a.kontenjan - b.kontenjan
        return sortDir === 'asc' ? diff : -diff
      }
      const cmp = a[sortKey].localeCompare(b[sortKey], 'tr')
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [sheetRows, query, ilFilter, birimFilter, sinavFilter, onlySelected, selectedIds, sortKey, sortDir])

  const buroPeriods = useMemo(() => Array.from(new Set(BURO_POSTINGS.map((p) => p.donem))), [])

  const filteredBuroPostings = useMemo(() => {
    const q = buroQuery.toLocaleLowerCase('tr')
    return [...BURO_POSTINGS]
      .sort((a, b) => {
        const aOrder = DATE_STATUS_ORDER[getBuroDateStatusKey(a, todayInTurkey)]
        const bOrder = DATE_STATUS_ORDER[getBuroDateStatusKey(b, todayInTurkey)]
        if (aOrder !== bOrder) return aOrder - bOrder
        return b.dateStart.localeCompare(a.dateStart)
      })
      .filter((posting) => {
        const matchesQuery = `${posting.kurum} ${posting.sehir} ${posting.aramaMetni ?? ''}`.toLocaleLowerCase('tr').includes(q)
        const matchesStatus = buroStatus === 'all' || (buroStatus === 'announced' ? hasResult(posting) : !hasResult(posting))
        const matchesDateStatus = buroDateFilter === 'all' || getBuroDateStatusKey(posting, todayInTurkey) === buroDateFilter
        return matchesQuery && matchesStatus && matchesDateStatus && (buroPeriod === 'all' || posting.donem === buroPeriod)
      })
  }, [buroQuery, buroStatus, buroDateFilter, buroPeriod, todayInTurkey])

  const postingPagination = useTablePagination(filteredBuroPostings, JSON.stringify([buroQuery, buroStatus, buroDateFilter, buroPeriod]))
  const rosterPagination = useTablePagination(filteredRows, JSON.stringify([excelOpen, activeTab, query, ilFilter, birimFilter, sinavFilter, sortKey, sortDir]))

  const filteredQuota = useMemo(() => filteredRows.reduce((sum, r) => sum + r.kontenjan, 0), [filteredRows])
  const totalQuota = useMemo(() => ICISLERI_BURO_ROWS.reduce((sum, r) => sum + r.kontenjan, 0), [])
  const valilikRows = useMemo(() => ICISLERI_BURO_ROWS.filter((r) => r.teskilat === 'Valilik'), [])
  const ilceRows = useMemo(() => ICISLERI_BURO_ROWS.filter((r) => r.teskilat === 'İlçe'), [])
  const valilikQuota = useMemo(() => valilikRows.reduce((sum, r) => sum + r.kontenjan, 0), [valilikRows])
  const ilceQuota = totalQuota - valilikQuota

  function exportCsv() {
    const rowsToExport: IcisleriBuroRow[] = onlySelected || (selectedIds.length > 0 && window.confirm('Sadece seçtiğiniz tercihleri mi indirmek istersiniz? (İptal: mevcut sekmedeki filtrelenen satırlar)'))
      ? ICISLERI_BURO_ROWS.filter((r) => selectedIds.includes(r.id))
      : filteredRows

    const header = ['Sıra', 'İl', 'Teşkilat', 'Bulunduğu Birim', 'Görevlendirileceği İlçe / Birim', 'Bölgesel Sınav Merkezi', 'Kontenjan']
    const lines = [
      header.map(csvEscape).join(';'),
      ...rowsToExport.map((row, idx) =>
        [idx + 1, row.il, row.teskilat, row.birim, row.gorevYeri, row.sinavMerkezi, row.kontenjan].map(csvEscape).join(';'),
      ),
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `icisleri_buro_${onlySelected ? 'tercihlerim' : activeSheet.toLocaleLowerCase('tr')}_${rowsToExport.length}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="excel-section" aria-label="Büro Personeli İlanları">
      <div className="buro-postings-card">
        <div className="section-heading buro-section-heading">
          <div>
            <div className="section-kicker">ÖN LİSANS · BÜRO PERSONELİ</div>
            <h2>Büro Personeli İlanları</h2>
          </div>
          <span className="result-count"><span>{filteredBuroPostings.length}</span> ilan listeleniyor</span>
        </div>

        <div className="filter-panel">
          <div className="filter-topline">
            <div className="tabs" role="tablist" aria-label="Sonuç durumuna göre filtrele">
              {buroTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={buroStatus === tab.id}
                  className={`tab ${buroStatus === tab.id ? 'tab-active' : ''}`}
                  onClick={() => setBuroStatus(tab.id)}
                >
                  {tab.label}
                  {tab.id !== 'all' && (
                    <span className="tab-count">{BURO_POSTINGS.filter((p) => (!hasResult(p)) === (tab.id === 'pending')).length}</span>
                  )}
                </button>
              ))}
            </div>
            <div className="filter-caption"><SlidersHorizontal size={14} /> Filtrele</div>
            <button
              type="button"
              className={`mobile-filter-toggle ${mobileBuroFiltersOpen || buroQuery || buroDateFilter !== 'all' || buroPeriod !== 'all' ? 'mobile-filter-toggle-active' : ''}`}
              onClick={() => setMobileBuroFiltersOpen((prev) => !prev)}
              aria-expanded={mobileBuroFiltersOpen}
              aria-label="Arama ve filtreleri aç veya kapat"
            >
              <SlidersHorizontal size={14} />
              {(buroQuery || buroDateFilter !== 'all' || buroPeriod !== 'all') && <span className="mobile-filter-dot" />}
            </button>
          </div>
          <div className={`filter-controls ${mobileBuroFiltersOpen ? 'filter-controls-open' : ''}`}>
            <label className="search-box">
              <Search size={16} />
              <span className="sr-only">Kurum veya şehir ara</span>
              <input value={buroQuery} onChange={(e) => setBuroQuery(e.target.value)} placeholder="Kurum veya şehir ara..." />
              {buroQuery && (
                <button type="button" className="clear-search" onClick={() => setBuroQuery('')} aria-label="Aramayı temizle">
                  <X size={13} />
                </button>
              )}
            </label>
            <label className="period-select">
              <Clock3 size={15} />
              <span className="sr-only">Başvuru durumu</span>
              <select value={buroDateFilter} onChange={(e) => setBuroDateFilter(e.target.value as BuroDateFilter)}>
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
              <select value={buroPeriod} onChange={(e) => setBuroPeriod(e.target.value)}>
                <option value="all">Tüm alım dönemleri</option>
                {buroPeriods.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
        </div>

        <div className="table-wrap buro-table-wrap" ref={postingPagination.tableRef}>
          <table className="postings-table">
            <thead>
              <tr>
                <th>KURUM ADI</th>
                <th>ALIM DÖNEMİ / TÜRÜ</th>
                <th>İLAN / BAŞVURU TARİHİ</th>
                <th>KONTENJAN</th>
                <th>TABAN PUAN</th>
                <th>NOTLAR</th>
                <th>İLAN PDF</th>
                <th><span className="sr-only">Detay</span></th>
              </tr>
            </thead>
            <tbody>
              {postingPagination.rows.map((posting) => {
                const statusMeta = getBuroDateStatus(posting, todayInTurkey)
                const isExpanded = expandedBuroId === posting.id
                const doneCount = (posting.sartlar ?? []).filter((_, idx) => Boolean(buroChecklist[`${posting.id}-${idx}`])).length
                return (
                  <Fragment key={posting.id}>
                    <tr
                      className={`posting-row ${isExpanded ? 'row-expanded' : ''} ${statusMeta.rowClass}`}
                      onClick={() => {
                        if (!posting.hasExcelBreakdown && posting.detay) {
                          setExpandedBuroId(isExpanded ? null : posting.id)
                        }
                      }}
                    >
                      <td>
                        <div className="institution-cell">
                          <span
                            className="institution-logo"
                            style={posting.logoBg ? { background: posting.logoBg, padding: '4px' } : undefined}
                            aria-hidden="true"
                          >
                            {posting.logo ? <Image src={posting.logo} alt="" width={36} height={36} /> : posting.logoText}
                          </span>
                          <span className="institution-copy">
                            <strong>{posting.kurum}</strong>
                            <span><MapPin size={12} />{posting.sehir}</span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="period-name">{posting.donem}</span>
                        <span className="type-name">{posting.tur}</span>
                      </td>
                      <td>
                        <div className="date-copy">
                          <span className="date-cell"><CalendarDays size={14} />{posting.tarih}</span>
                          <span className={statusMeta.labelClass}>{statusMeta.label}</span>
                        </div>
                      </td>
                      <td><span className="quota-badge">{posting.kontenjan} <small>kişi</small></span></td>
                      <td>
                        <div className="score-cell-wrap">
                          <span className="mobile-cell-label">Taban puan</span>
                          {posting.scores ? (
                            <button type="button" className="buro-excel-toggle" aria-expanded={isExpanded}
                              onClick={(event) => {
                                event.stopPropagation()
                                setExpandedBuroId(isExpanded ? null : posting.id)
                              }}>
                              Kapanışlar ({posting.scores.length})
                              {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                            </button>
                          ) : <span className="pending-badge"><span />Bekleniyor</span>}
                        </div>
                      </td>
                      <td><span className="note-text">{posting.notlar}</span></td>
                      <td>
                        <div className="pdf-cell-actions">
                          {posting.pdfUrl && (
                            <button
                              type="button"
                              className="table-icon-btn table-icon-pdf"
                              title="Resmî İlan PDF'ini aç / indir"
                              aria-label={`${posting.kurum} resmî PDF ilanı`}
                              onClick={(e) => {
                                e.stopPropagation()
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
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink size={13} />
                            <span className="table-icon-label">Duyuru Sayfası</span>
                          </a>
                        </div>
                      </td>
                      <td>
                        {posting.hasExcelBreakdown ? (
                          <button
                            type="button"
                            className="buro-excel-toggle"
                            onClick={(e) => { e.stopPropagation(); setExcelOpen((prev) => !prev) }}
                            aria-expanded={excelOpen}
                          >
                            <FileSpreadsheet size={13} />
                            <span>{excelOpen ? 'Excel Gizle' : 'Excel Aç'}</span>
                            {excelOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="row-toggle"
                            onClick={(e) => { e.stopPropagation(); setExpandedBuroId(isExpanded ? null : posting.id) }}
                            aria-label={`${posting.kurum} ayrıntıları`}
                            aria-expanded={isExpanded}
                          >
                            <ChevronRight size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                    {isExpanded && posting.scores && (
                      <tr className="detail-table-row">
                        <td colSpan={8}><InterviewScores scores={posting.scores} /></td>
                      </tr>
                    )}
                    {isExpanded && posting.detay && (
                      <tr className="detail-table-row">
                        <td colSpan={8}>
                          <div className="detail-row">
                            <span className="detail-icon"><Check size={15} /></span>
                            <div className="detail-body">
                              <div className="detail-head">
                                <strong>{posting.kurum} hakkında</strong>
                                <div className="detail-head-actions">
                                  {posting.pdfUrl && (
                                    <button
                                      type="button"
                                      className="detail-apply-link detail-pdf-btn"
                                      onClick={(e) => {
                                        e.stopPropagation()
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
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span>Resmî ilana git</span>
                                    <ExternalLink size={12} />
                                  </a>
                                </div>
                              </div>
                              <p>{posting.detay}{posting.updated ? ` · Son güncelleme: ${posting.updated}` : ''}</p>
                              {posting.gorevYerleri && <PostingLocations locations={posting.gorevYerleri} />}
                              {posting.sartlar && posting.sartlar.length > 0 && (
                                <div className="detail-checklist" onClick={(e) => e.stopPropagation()}>
                                  <div className="detail-checklist-header">
                                    <span>Şart &amp; Evrak Kontrol Listesi</span>
                                    <span>{doneCount}/{posting.sartlar.length} hazır</span>
                                  </div>
                                  <div className="detail-checklist-items">
                                    {posting.sartlar.map((item, idx) => {
                                      const key = `${posting.id}-${idx}`
                                      const isChecked = Boolean(buroChecklist[key])
                                      return (
                                        <button
                                          key={item}
                                          type="button"
                                          className={`checklist-item ${isChecked ? 'checklist-item-done' : ''}`}
                                          onClick={() => setBuroChecklist((prev) => ({ ...prev, [key]: !prev[key] }))}
                                          aria-pressed={isChecked}
                                        >
                                          {isChecked ? <CheckSquare size={14} /> : <Square size={14} />}
                                          <span>{item}</span>
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                            <button type="button" onClick={() => setExpandedBuroId(null)} aria-label="Detayı kapat">
                              <X size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
          {filteredBuroPostings.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon"><Search size={20} /></span>
              <strong>İlan bulunamadı</strong>
              <span>Arama veya filtrelerinizi değiştirmeyi deneyin.</span>
              <button type="button" onClick={() => { setBuroQuery(''); setBuroPeriod('all'); setBuroStatus('all'); setBuroDateFilter('all') }}>
                Filtreleri temizle
              </button>
            </div>
          )}
        </div>
        <TablePagination label="Büro personeli ilanı sayfaları" {...postingPagination.controls} />
        <div className="table-bottom"><span><span className="bottom-dot" /> Veriler düzenli olarak güncellenir</span><span>Son kontrol: 28 Kasım 2026</span></div>
      </div>

      {excelOpen && (
        <>
          <div className="excel-hero-card">
        <div className="excel-hero-top">
          <div>
            <span className="excel-kicker"><FileSpreadsheet size={13} /> T.C. İÇİŞLERİ BAKANLIĞI · EK-1/B &amp; EK-1/C</span>
            <h2>Büro Personeli (Ön Lisans - Diğer) Pozisyon Tablosu</h2>
            <p>
              Bilgisayar Programcılığı (3249) dahil ilgili ön lisans mezunları KPSSP93 ≥ 60 puanıyla başvurabilir.
              Valilik (Ek-1/b) ve İlçe (Ek-1/c) listeleri ayrı sekmelerde yer alır; toplamda en fazla <strong>30 yer</strong> seçebilirsiniz.
            </p>
          </div>
          <div className="excel-hero-actions">
            <button
              type="button"
              className="detail-apply-link detail-pdf-btn"
              onClick={() => openPostingPdf('T.C. İçişleri Bakanlığı', '/ilan-pdfleri/icisleri-2026-4b.pdf')}
            >
              <FileDown size={12} />
              <span>Resmî PDF İlanı</span>
            </button>
            <a className="detail-apply-link" href={ICISLERI_META.duyuruUrl} target="_blank" rel="noopener noreferrer">
              <span>İçişleri Duyurular</span>
              <ExternalLink size={12} />
            </a>
            <button type="button" className="excel-export-btn" onClick={exportCsv}>
              <Download size={14} />
              <span>Excel (CSV) İndir</span>
            </button>
          </div>
        </div>

        <div className="excel-kpi-strip">
          <div className="excel-kpi">
            <span>Toplam Kontenjan</span>
            <strong>{totalQuota} kişi</strong>
            <small>{valilikQuota} Valilik · {ilceQuota} İlçe</small>
          </div>
          <div className="excel-kpi">
            <span>Başvuru Tarihleri</span>
            <strong>{ICISLERI_META.basvuruTarihi}</strong>
            <small>e-Devlet</small>
          </div>
          <div className="excel-kpi">
            <span>{onlySelected ? 'Seçilen Kadro' : `${activeSheet} Filtresi`}</span>
            <strong>{filteredQuota} kişi</strong>
            <small>{filteredRows.length} satır listeleniyor</small>
          </div>
          <div className={`excel-kpi ${selectedIds.length > 0 ? 'excel-kpi-active' : ''}`}>
            <span>Tercih Sepetim</span>
            <strong>{selectedIds.length} / {ICISLERI_META.maxTercih}</strong>
            <small>{selectedIds.length === 0 ? 'Satırlardan seçebilirsin' : 'Valilik + İlçe toplamı'}</small>
          </div>
        </div>
      </div>

      <div className="excel-sheet-tabs" role="tablist" aria-label="Teşkilat dağılım sekmeleri">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'Valilik'}
          className={`excel-sheet-tab ${activeTab === 'Valilik' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => switchSheet('Valilik')}
        >
          <Landmark size={15} />
          <span>Valilik Birimleri (Ek-1/b)</span>
          <span className="excel-sheet-badge">{valilikQuota} kadro · {valilikRows.length} satır</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'İlçe'}
          className={`excel-sheet-tab ${activeTab === 'İlçe' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => switchSheet('İlçe')}
        >
          <Building2 size={15} />
          <span>İlçe Birimleri / Taşra (Ek-1/c)</span>
          <span className="excel-sheet-badge">{ilceQuota} kadro · {ilceRows.length} satır</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'selected'}
          className={`excel-sheet-tab ${activeTab === 'selected' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setActiveTab('selected')}
        >
          <CheckSquare size={15} />
          <span>Seçtiğim Tercihler</span>
          <span className="excel-sheet-badge">{selectedIds.length} / 30</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'centers'}
          className={`excel-sheet-tab ${activeTab === 'centers' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setActiveTab('centers')}
        >
          <Compass size={15} />
          <span>Başvuru &amp; Sınav Merkezleri (Ek-2)</span>
          <span className="excel-sheet-badge">6 bölge</span>
        </button>
      </div>

      {activeTab === 'centers' ? (
        <div className="centers-panel">
          <div className="centers-info-card">
            <div>
              <strong>Elektronik Başvuru Yeri ve İletişim</strong>
              <p>
                Başvurular <strong>{ICISLERI_META.basvuruTarihi}</strong> tarihleri arasında{' '}
                <a href={ICISLERI_META.duyuruUrl} target="_blank" rel="noopener noreferrer">www.icisleri.gov.tr</a>{' '}
                Duyurular bölümündeki <em>“{ICISLERI_META.basvuruModulu}”</em> linki üzerinden e-Devlet ile yapılır (posta/şahsen başvuru kabul edilmez).
              </p>
            </div>
            <div className="centers-contact-pills">
              <span><Phone size={13} /> {ICISLERI_META.telefon}</span>
              <span><Mail size={13} /> {ICISLERI_META.eposta}</span>
            </div>
          </div>

          <div className="centers-grid">
            {EXAM_CENTERS_EK2.map((region) => (
              <article key={region.sira} className="center-card">
                <div className="center-card-top">
                  <div>
                    <span className="center-region-kicker">{region.sira}. BÖLGE</span>
                    <h3>{region.bolge}</h3>
                    <span className="center-venue"><MapPin size={12} /> Sınav Yeri: <strong>{region.sinavYeri}</strong></span>
                  </div>
                  <span className="center-il-count">{region.iller.length} il</span>
                </div>
                <div className="center-iller-list">
                  {region.iller.map((il) => (
                    <span key={il} className="center-il-chip">{il}</span>
                  ))}
                </div>
                <div className="center-card-actions">
                  <button
                    type="button"
                    className="excel-pill-btn"
                    onClick={() => {
                      setSinavFilter(region.sinavYeri)
                      switchSheet('Valilik', true)
                    }}
                  >
                    <span>Valilik kadroları</span>
                  </button>
                  <button
                    type="button"
                    className="excel-pill-btn"
                    onClick={() => {
                      setSinavFilter(region.sinavYeri)
                      switchSheet('İlçe', true)
                    }}
                  >
                    <span>İlçe kadroları</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <>

      <div className="excel-toolbar excel-toolbar-attached">
        <div className="excel-toolbar-row excel-toolbar-row-4">
          <label className="search-box excel-search">
            <Search size={15} />
            <span className="sr-only">İl, ilçe veya birim ara</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={activeSheet === 'Valilik' && !onlySelected ? 'Valilik ili veya birim ara...' : 'İl, ilçe, birim veya sınav merkezi ara...'}
            />
            {query && (
              <button type="button" className="clear-search" onClick={() => setQuery('')} aria-label="Aramayı temizle">
                <X size={13} />
              </button>
            )}
          </label>

          <label className="period-select excel-select">
            <MapPin size={14} />
            <select value={ilFilter} onChange={(e) => setIlFilter(e.target.value)} aria-label="İl filtresi">
              <option value="all">Tüm iller ({provinces.length})</option>
              {provinces.map(([il, count]) => (
                <option key={il} value={il}>{il} ({count})</option>
              ))}
            </select>
          </label>

          <label className="period-select excel-select">
            <select value={birimFilter} onChange={(e) => setBirimFilter(e.target.value)} aria-label="Birim filtresi">
              <option value="all">Tüm birimler</option>
              {birimler.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>

          <label className="period-select excel-select">
            <select value={sinavFilter} onChange={(e) => setSinavFilter(e.target.value)} aria-label="Sınav merkezi filtresi">
              <option value="all">Tüm sınav merkezleri</option>
              {sinavMerkezleri.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="excel-mobile-sort">
            <label className="period-select excel-select">
              <ArrowUpDown size={14} aria-hidden="true" />
              <select value={sortKey} onChange={(e) => handleSort(e.target.value as SortKey)} aria-label="Kadroları sırala">
                <option value="il">İle göre sırala</option>
                <option value="birim">Birime göre sırala</option>
                <option value="gorevYeri">Görev yerine göre sırala</option>
                <option value="sinavMerkezi">Sınav merkezine göre sırala</option>
                <option value="kontenjan">Kontenjana göre sırala</option>
              </select>
            </label>
            <button type="button" className="excel-pill-btn" onClick={() => handleSort(sortKey)} aria-label={`Sıralama yönü: ${sortDir === 'asc' ? 'artan' : 'azalan'}. Yönü değiştir`}>
              {sortDir === 'asc' ? 'Artan' : 'Azalan'}
            </button>
          </div>
        </div>

        {(selectedIds.length > 0 || query || ilFilter !== 'all' || birimFilter !== 'all' || sinavFilter !== 'all' || limitNotice) && (
          <div className="excel-toolbar-meta">
            <div className="excel-quick-actions">
              {selectedIds.length > 0 && (
                <button type="button" className="excel-pill-btn" onClick={() => { persistSelected([]); if (onlySelected) setActiveTab('Valilik') }}>
                  <Trash2 size={13} />
                  <span>Seçimi temizle ({selectedIds.length})</span>
                </button>
              )}
              {(query || ilFilter !== 'all' || birimFilter !== 'all' || sinavFilter !== 'all') && (
                <button
                  type="button"
                  className="excel-pill-btn"
                  onClick={() => {
                    setQuery('')
                    setIlFilter('all')
                    setBirimFilter('all')
                    setSinavFilter('all')
                  }}
                >
                  <X size={13} />
                  <span>Filtreleri sıfırla</span>
                </button>
              )}
            </div>
            {limitNotice && <span className="excel-limit-notice" role="status">{limitNotice}</span>}
          </div>
        )}
      </div>

      <div className="excel-table-wrap" ref={rosterPagination.tableRef}>
        <table className="excel-table">
          <thead>
            <tr>
              <th className="excel-col-num">#</th>
              <th className="excel-col-check">Tercih</th>
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('il')}>
                  <span>İL</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              {onlySelected && <th>TEŞKİLAT</th>}
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('birim')}>
                  <span>BULUNDUĞU BİRİM</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              {(activeSheet === 'İlçe' || onlySelected) && (
                <th>
                  <button type="button" className="excel-sort-btn" onClick={() => handleSort('gorevYeri')}>
                    <span>GÖREVLENDİRİLECEĞİ İLÇE / BİRİM</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>
              )}
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('sinavMerkezi')}>
                  <span>SÖZLÜ SINAV MERKEZİ</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="excel-col-quota">
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('kontenjan')}>
                  <span>KONT.</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rosterPagination.rows.map((row, idx) => {
              const isSelected = selectedIds.includes(row.id)
              return (
                <tr key={row.id} className={isSelected ? 'excel-row-selected' : undefined}>
                  <td className="excel-col-num">{rosterPagination.offset + idx + 1}</td>
                  <td className="excel-col-check">
                    <button
                      type="button"
                      className={`excel-check-btn ${isSelected ? 'excel-check-btn-active' : ''}`}
                      onClick={() => toggleRowSelection(row.id)}
                      aria-label={`${row.il} ${row.gorevYeri} tercih et`}
                      aria-pressed={isSelected}
                    >
                      {isSelected ? <CheckSquare size={15} /> : <Square size={15} />}
                    </button>
                  </td>
                  <td className="excel-cell-il">{row.il}</td>
                  {onlySelected && (
                    <td>
                      <span className={`excel-type-badge ${row.teskilat === 'Valilik' ? 'excel-type-valilik' : 'excel-type-ilce'}`}>
                        {row.teskilat}
                      </span>
                    </td>
                  )}
                  <td><span className="mobile-cell-label">Bulunduğu birim</span>{row.birim}</td>
                  {(activeSheet === 'İlçe' || onlySelected) && (
                    <td className="excel-cell-place">
                      <span className="mobile-cell-label">Görev yeri</span>
                      {row.gorevYeri.includes(' / ') ? (
                        <>
                          <strong>{row.gorevYeri.split(' / ')[0]}</strong>
                          <span> / {row.gorevYeri.split(' / ').slice(1).join(' / ')}</span>
                        </>
                      ) : (
                        <strong>{row.gorevYeri}</strong>
                      )}
                    </td>
                  )}
                  <td className="excel-cell-exam"><span className="mobile-cell-label">Sözlü sınav merkezi</span>{row.sinavMerkezi}</td>
                  <td className="excel-col-quota">
                    <span className="mobile-cell-label">Kontenjan</span>
                    <span className="excel-quota-pill">{row.kontenjan}</span>
                  </td>
                </tr>
              )
            })}
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={onlySelected ? 8 : activeSheet === 'İlçe' ? 7 : 6} className="excel-empty">
                  {onlySelected ? 'Henüz tercih seçmediniz.' : 'Eşleşen pozisyon bulunamadı. Filtreleri değiştirmeyi deneyin.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <TablePagination label="İçişleri kadro sayfaları" {...rosterPagination.controls} />
        </>
      )}
        </>
      )}
      <PdfPreviewDialog
        open={Boolean(pdfPreview)}
        title={pdfPreview?.title ?? ''}
        pdfUrl={pdfPreview?.url ?? null}
        onClose={() => setPdfPreview(null)}
      />
    </section>
  )
}
