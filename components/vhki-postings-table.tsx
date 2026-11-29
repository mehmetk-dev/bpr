'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { CalendarDays, Check, CheckSquare, ChevronDown, ChevronRight, Clock3, ExternalLink, FileDown, MapPin, Search, SlidersHorizontal, Square, X } from 'lucide-react'
import PdfPreviewDialog from '@/components/pdf-preview-dialog'

export type VhkiPosting = {
  id: string
  kurum: string
  logo?: string
  logoBg: string
  logoText: string
  sehir: string
  donem: string
  tur: string
  tarih: string
  dateStart: string
  dateEnd: string
  kontenjan: number
  tabanPuan: number | null
  notlar: string
  detay: string
  sartlar: string[]
  basvuruUrl: string
  pdfUrl?: string
  updated: string
}

export const VHKI_POSTINGS: VhkiPosting[] = [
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

const CHECKLIST_STORAGE_KEY = 'puanpusula:vhki-checklist'

function diffDaysIso(fromIso: string, toIso: string) {
  const fromUtc = Date.parse(`${fromIso}T00:00:00Z`)
  const toUtc = Date.parse(`${toIso}T00:00:00Z`)
  return Math.round((toUtc - fromUtc) / 86_400_000)
}

function getVhkiDateStatus(posting: VhkiPosting, today: string) {
  if (posting.dateEnd < today) {
    const daysAgo = diffDaysIso(posting.dateEnd, today)
    return {
      status: 'expired' as const,
      rowClass: 'row-expired',
      labelClass: 'expired-label',
      label: daysAgo === 1 ? 'Dün sona erdi' : `Süresi geçti · ${daysAgo} gün önce`,
    }
  }
  if (posting.dateStart > today) {
    const untilStart = diffDaysIso(today, posting.dateStart)
    return {
      status: 'upcoming' as const,
      rowClass: 'row-upcoming',
      labelClass: 'status-label-upcoming',
      label: untilStart === 1 ? 'Yarın başlıyor' : `${untilStart} gün sonra başlıyor`,
    }
  }
  const remaining = diffDaysIso(today, posting.dateEnd)
  return {
    status: 'active' as const,
    rowClass: 'row-active',
    labelClass: 'status-label-active',
    label: remaining === 0 ? 'Başvurular açık · Bugün son gün' : `Başvurular açık · Son ${remaining} gün`,
  }
}

export default function VhkiPostingsTable({ todayInTurkey }: { todayInTurkey: string }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | 'announced' | 'pending'>('all')
  const [dateFilter, setDateFilter] = useState<'all' | 'active' | 'upcoming' | 'expired'>('all')
  const [period, setPeriod] = useState('all')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(VHKI_POSTINGS[0]?.id ?? null)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY)
      if (raw) setCheckedItems(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      // Ignore invalid localStorage payloads
    }
  }, [])

  const toggleChecklistItem = (postingId: string, idx: number) => {
    const key = `${postingId}-${idx}`
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage write errors
      }
      return next
    })
  }

  const periods = useMemo(() => Array.from(new Set(VHKI_POSTINGS.map((p) => p.donem))), [])

  const filtered = useMemo(() => {
    return VHKI_POSTINGS.filter((posting) => {
      const matchesQuery = `${posting.kurum} ${posting.sehir} ${posting.notlar}`
        .toLocaleLowerCase('tr')
        .includes(query.toLocaleLowerCase('tr'))
      const matchesStatus = status === 'all' || (status === 'announced' ? posting.tabanPuan !== null : posting.tabanPuan === null)
      const dateMeta = getVhkiDateStatus(posting, todayInTurkey)
      const matchesDateStatus = dateFilter === 'all' || dateMeta.status === dateFilter
      return matchesQuery && matchesStatus && matchesDateStatus && (period === 'all' || posting.donem === period)
    })
  }, [query, status, dateFilter, period, todayInTurkey])

  const openPostingPdf = (title: string, url: string) => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      window.location.assign(`/ilan-pdf?file=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`)
      return
    }
    setPdfPreview({ title, url })
  }

  return (
    <section className="list-section" aria-label="VHKİ ilanları listesi">
      <div className="section-heading">
        <div>
          <div className="section-kicker">VERİ HAZIRLAMA VE KONTROL İŞLETMENİ · İLGİLİ ALAN</div>
          <h2>VHKİ İlanları</h2>
        </div>
        <span className="result-count"><span>{filtered.length}</span> ilan listeleniyor</span>
      </div>

      <div className="filter-panel">
        <div className="filter-topline">
          <div className="tabs" role="tablist" aria-label="VHKİ sonuç durumuna göre filtrele">
            <button role="tab" aria-selected={status === 'all'} className={`tab ${status === 'all' ? 'tab-active' : ''}`} onClick={() => setStatus('all')}>
              Tümü
            </button>
            <button role="tab" aria-selected={status === 'announced'} className={`tab ${status === 'announced' ? 'tab-active' : ''}`} onClick={() => setStatus('announced')}>
              Sonucu Açıklananlar
            </button>
            <button role="tab" aria-selected={status === 'pending'} className={`tab ${status === 'pending' ? 'tab-active' : ''}`} onClick={() => setStatus('pending')}>
              Sonuç Bekleniyor
              <span className="tab-count">{VHKI_POSTINGS.filter((p) => p.tabanPuan === null).length}</span>
            </button>
          </div>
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
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kurum veya şehir ara..." />
            {query && <button type="button" className="clear-search" onClick={() => setQuery('')} aria-label="Aramayı temizle"><X size={13} /></button>}
          </label>
          <label className="period-select">
            <Clock3 size={15} />
            <span className="sr-only">Başvuru durumu</span>
            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}>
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
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="all">Tüm alım dönemleri</option>
              {periods.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>

      <div className="table-wrap">
        <table className="postings-table">
          <thead>
            <tr>
              <th>KURUM ADI</th>
              <th>ALIM DÖNEMİ / TÜRÜ</th>
              <th>İLAN / BAŞVURU TARİHİ</th>
              <th>KONTENJAN</th>
              <th>TABAN PUAN</th>
              <th>ŞARTLAR</th>
              <th>İLAN PDF</th>
              <th><span className="sr-only">Detay</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((posting) => {
              const isExpanded = expandedId === posting.id
              const dateMeta = getVhkiDateStatus(posting, todayInTurkey)
              const doneCount = posting.sartlar.filter((_, idx) => checkedItems[`${posting.id}-${idx}`]).length
              return (
                <Fragment key={posting.id}>
                  <tr
                    className={`posting-row ${isExpanded ? 'row-expanded' : ''} ${dateMeta.rowClass}`}
                    onClick={() => setExpandedId(isExpanded ? null : posting.id)}
                  >
                    <td>
                      <div className="institution-cell">
                        <span className="institution-logo" aria-hidden="true">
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
                        <span className={dateMeta.labelClass}>{dateMeta.label}</span>
                      </div>
                    </td>
                    <td><span className="quota-badge">{posting.kontenjan} <small>kişi</small></span></td>
                    <td>
                      <div className="score-cell-wrap">
                        <span className="mobile-cell-label">Taban puan</span>
                        {posting.tabanPuan !== null ? (
                          <span className="score-badge"><Check size={12} />{posting.tabanPuan.toFixed(2)}</span>
                        ) : (
                          <span className="pending-badge"><span />Bekleniyor</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <ul className="note-list">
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
                        className="expand-btn"
                        aria-expanded={isExpanded}
                        aria-label={`${posting.kurum} detayını ${isExpanded ? 'kapat' : 'aç'}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          setExpandedId(isExpanded ? null : posting.id)
                        }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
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
                                <a className="detail-apply-link" href={posting.basvuruUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                                  <span>Resmî ilana git</span>
                                  <ExternalLink size={12} />
                                </a>
                              </div>
                            </div>
                            <p>{posting.detay} · Son güncelleme: {posting.updated}</p>
                            <div className="detail-checklist" onClick={(e) => e.stopPropagation()}>
                              <div className="detail-checklist-header">
                                <span>Şart &amp; Evrak Kontrol Listesi</span>
                                <span>{doneCount}/{posting.sartlar.length} hazır</span>
                              </div>
                              <div className="detail-checklist-items">
                                {posting.sartlar.map((item, idx) => {
                                  const isChecked = Boolean(checkedItems[`${posting.id}-${idx}`])
                                  return (
                                    <button key={item} type="button" className={`checklist-item ${isChecked ? 'checklist-item-done' : ''}`} onClick={() => toggleChecklistItem(posting.id, idx)} aria-pressed={isChecked}>
                                      {isChecked ? <CheckSquare size={14} /> : <Square size={14} />}
                                      <span>{item}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                          <button type="button" onClick={() => setExpandedId(null)} aria-label="Detayı kapat">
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
        {filtered.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon"><Search size={20} /></span>
            <strong>İlan bulunamadı</strong>
            <span>Arama veya filtrelerinizi değiştirmeyi deneyin.</span>
            <button type="button" onClick={() => { setQuery(''); setPeriod('all'); setStatus('all'); setDateFilter('all') }}>Filtreleri temizle</button>
          </div>
        )}
      </div>

      <div className="table-bottom">
        <span><span className="bottom-dot" /> Bilgisayar Programcılığı mezunları doğrudan diplomasıyla başvurabilir</span>
        <span>Son kontrol: 29 Kasım 2026</span>
      </div>

      <PdfPreviewDialog open={Boolean(pdfPreview)} title={pdfPreview?.title ?? ''} pdfUrl={pdfPreview?.url ?? null} onClose={() => setPdfPreview(null)} />
    </section>
  )
}
