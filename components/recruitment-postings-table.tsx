'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import type { ICISLERI_SCORES } from '@/lib/icisleri-scores'
import Image from 'next/image'
import { CalendarDays, Check, CheckSquare, ChevronDown, ChevronRight, Clock3, ExternalLink, FileDown, MapPin, Search, SlidersHorizontal, Square, X } from 'lucide-react'
import PdfPreviewDialog from '@/components/pdf-preview-dialog'
import TablePagination, { useTablePagination } from '@/components/table-pagination'

export type RecruitmentPosting = {
  id: string
  kurum: string
  logo?: string
  logoBg?: string
  logoText?: string
  logoVariant?: 'wordmark'
  aramaMetni?: string
  sehir: string
  donem: string
  tur: string
  tarih: string
  dateStart: string
  dateEnd: string
  kontenjan: number
  tabanPuan: number | null
  tavanPuan?: number | null
  notlar: string
  detay?: string
  sartlar?: string[]
  basvuruUrl: string
  pdfUrl?: string
  scores?: typeof ICISLERI_SCORES
  sozluSinav?: OralExam
  gorevYerleri?: { yer: string; kontenjan: number }[]
  updated?: string
}

type OralExam = {
  pdfUrl: string
  schedule: string
  puanlar: { yer: string; puan: number }[]
}

const preciseScore = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 5,
  maximumFractionDigits: 5,
})

export function ScoreToggle({ score, count, expanded, panelId, onToggle }: {
  score: number
  count: number
  expanded: boolean
  panelId: string
  onToggle: () => void
}) {
  return (
    <button type="button" className="score-badge score-toggle" aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      title={`${count} kadronun en düşük sözlü sınava çağrı puanı`}
      onClick={(event) => { event.stopPropagation(); onToggle() }}>
      <span className="sr-only">{count} kadronun kapanışları, en düşük puan </span>
      {preciseScore.format(score)} <ChevronDown size={13} />
    </button>
  )
}

export function InterviewScores({ scores }: { scores: typeof ICISLERI_SCORES }) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLocaleLowerCase('tr-TR')
  const filtered = scores.filter(({ il, ilce, birim }) =>
    [il, ilce, birim].join(' ').toLocaleLowerCase('tr-TR').includes(term)
  )
  return (
    <section className="detail-row interview-panel">
      <strong>Sözlü sınava çağrı taban puanları</strong>
      <p>Her kadro için kontenjanın dört katına giren son adayın KPSS puanı gösteriliyor.
        Liste, paylaşılan ekran görüntülerinden derlenen {scores.length} kadroyla sınırlıdır. Puanlar resmî olarak doğrulanmadı.</p>
      <div className="interview-tools">
        <label className="search-box">
          <Search size={15} />
          <input type="search" aria-label="İl, ilçe veya birim ara" placeholder="İl, ilçe veya birim ara"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <span role="status">{filtered.length ? filtered.length + ' kadro' : 'Eşleşen kadro bulunamadı.'}</span>
      </div>
      <ul className="interview-grid">
        {filtered.map(({ il, ilce, birim, puan }) => (
          <li key={il + ilce + birim}>
            <span><b>{il} · {ilce}</b><br />{birim}</span>
            <strong>{puan}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PostingScoreCell({
  scores,
  tabanPuan,
  tavanPuan,
  exam,
  scoreExpanded,
  scorePanelId,
  onToggle,
  onPdf,
}: {
  tabanPuan: number | null
  tavanPuan?: number | null
  scores?: typeof ICISLERI_SCORES
  exam?: OralExam
  scoreExpanded: boolean
  scorePanelId: string
  onToggle: () => void
  onPdf: () => void
}) {
  if (scores && tabanPuan !== null) {
    return <ScoreToggle score={tabanPuan} count={scores.length} expanded={scoreExpanded}
      panelId={scorePanelId} onToggle={onToggle} />
  }

  if (exam && tabanPuan !== null) {
    return (
      <OralExamScore
        score={tabanPuan}
        expanded={scoreExpanded}
        panelId={scorePanelId}
        onToggle={onToggle}
        onPdf={onPdf}
      />
    )
  }

  if (tabanPuan !== null) {
    return (
      <>
        <span className="score-badge">
          <Check size={12} />
          {preciseScore.format(tabanPuan)}
        </span>
        {tavanPuan != null && (
          <span className="score-ceiling">Tavan: {preciseScore.format(tavanPuan)}</span>
        )}
      </>
    )
  }

  return <span className="pending-badge"><span />Bekleniyor</span>
}
export function OralExamScore({ score, expanded, panelId, onToggle, onPdf }: {
  score: number
  expanded: boolean
  panelId: string
  onToggle: () => void
  onPdf: () => void
}) {
  return (
    <div className="score-actions" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="score-badge score-toggle" aria-expanded={expanded} aria-controls={panelId} onClick={onToggle}>
        <span className="sr-only">Görev yerine göre sözlü sınava çağrı puanları</span>
        {preciseScore.format(score)} <ChevronDown size={13} />
      </button>
      <button type="button" className="detail-apply-link detail-pdf-btn" aria-label="Sözlü sınava çağrı PDF’i" onClick={onPdf}>
        <FileDown size={12} /> PDF
      </button>
    </div>
  )
}

export function OralExamScoreRow({ exam, panelId, expanded }: { exam: OralExam; panelId: string; expanded: boolean }) {
  return (
    <tr className="detail-table-row oral-exam-row" id={panelId} hidden={!expanded}>
      <td colSpan={8}>
        <section className="posting-detail-section oral-exam-panel">
          <h3>Sözlü sınava çağrı taban puanları · KPSS P93</h3>
          <ul className="posting-score-list">
            {exam.puanlar.map(({ yer, puan }) => (
              <li key={yer}><span>{yer}</span><strong>{preciseScore.format(puan)}</strong></li>
            ))}
          </ul>
        </section>
      </td>
    </tr>
  )
}

export function OralExamLocations({ exam }: { exam: OralExam }) {
  return (
    <section className="posting-detail-section">
      <h3>Görev yerleri</h3>
      <ul className="posting-location-list">
        {exam.puanlar.map(({ yer }) => (
          <li key={yer}><MapPin size={12} aria-hidden="true" />{yer}</li>
        ))}
      </ul>
    </section>
  )
}

export function PostingLocations({ locations }: { locations: NonNullable<RecruitmentPosting['gorevYerleri']> }) {
  return (
    <section className="posting-detail-section">
      <h3>Görev yerleri ve kontenjanlar</h3>
      <ul className="posting-quota-list">
        {locations.map(({ yer, kontenjan }) => (
          <li key={yer}><span>{yer}</span><strong className="quota-badge">{kontenjan} kişi</strong></li>
        ))}
      </ul>
    </section>
  )
}

function diffDaysIso(fromIso: string, toIso: string) {
  const fromUtc = Date.parse(`${fromIso}T00:00:00Z`)
  const toUtc = Date.parse(`${toIso}T00:00:00Z`)
  return Math.round((toUtc - fromUtc) / 86_400_000)
}

function getDateStatus(posting: RecruitmentPosting, today: string) {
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

type RecruitmentPostingsTableProps = {
  todayInTurkey: string
  postings: RecruitmentPosting[]
  title: string
  kicker?: string
  summary?: string
  lastChecked: string
  storageKey?: string
}

export default function RecruitmentPostingsTable({
  todayInTurkey, postings, title, kicker, summary, lastChecked, storageKey,
}: RecruitmentPostingsTableProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | 'announced' | 'pending'>('all')
  const [dateFilter, setDateFilter] = useState<'all' | 'active' | 'upcoming' | 'expired'>('all')
  const [period, setPeriod] = useState('all')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null)

  useEffect(() => {
    if (!storageKey) return
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) setCheckedItems(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      // Ignore invalid localStorage payloads
    }
  }, [storageKey])

  const toggleChecklistItem = (postingId: string, idx: number) => {
    if (!storageKey) return
    const key = `${postingId}-${idx}`
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Ignore storage write errors
      }
      return next
    })
  }

  const periods = useMemo(() => Array.from(new Set(postings.map((p) => p.donem))), [postings])

  const filtered = useMemo(() => {
    return postings.filter((posting) => {
      const matchesQuery = `${posting.kurum} ${posting.sehir} ${posting.notlar} ${posting.tur} ${posting.aramaMetni ?? ''}`
        .toLocaleLowerCase('tr')
        .includes(query.toLocaleLowerCase('tr'))
      const matchesStatus = status === 'all' || (status === 'announced' ? posting.tabanPuan !== null : posting.tabanPuan === null)
      const dateMeta = getDateStatus(posting, todayInTurkey)
      const matchesDateStatus = dateFilter === 'all' || dateMeta.status === dateFilter
      return matchesQuery && matchesStatus && matchesDateStatus && (period === 'all' || posting.donem === period)
    })
  }, [query, status, dateFilter, period, todayInTurkey, postings])
  const pagination = useTablePagination(filtered, JSON.stringify([query, status, dateFilter, period]))

  const openPostingPdf = (title: string, url: string) => {
    if (url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      window.location.assign(`/ilan-pdf?file=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`)
      return
    }
    setPdfPreview({ title, url })
  }

  return (
    <section className="list-section" aria-label={title}>
      <div className="section-heading">
        <div>
          {kicker && <div className="section-kicker">{kicker}</div>}
          <h2>{title}</h2>
        </div>
        <span className="result-count"><span>{filtered.length}</span> ilan listeleniyor</span>
      </div>

      <div className="filter-panel">
        <div className="filter-topline">
          <div className="tabs" role="tablist" aria-label={`${title} sonuç durumuna göre filtrele`}>
            <button role="tab" aria-selected={status === 'all'} className={`tab ${status === 'all' ? 'tab-active' : ''}`} onClick={() => setStatus('all')}>
              Tümü
            </button>
            <button role="tab" aria-selected={status === 'announced'} className={`tab ${status === 'announced' ? 'tab-active' : ''}`} onClick={() => setStatus('announced')}>
              Sonucu Açıklananlar
              <span className="tab-count">{postings.filter((p) => p.tabanPuan !== null).length}</span>
            </button>
            <button role="tab" aria-selected={status === 'pending'} className={`tab ${status === 'pending' ? 'tab-active' : ''}`} onClick={() => setStatus('pending')}>
              Sonuç Bekleniyor
              <span className="tab-count">{postings.filter((p) => p.tabanPuan === null).length}</span>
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

      <div className="table-wrap" ref={pagination.tableRef}>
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
            {pagination.rows.map((posting) => {
              const isExpanded = expandedId === posting.id
              const exam = posting.sozluSinav
              const scoreExpanded = expandedScoreId === posting.id
              const scorePanelId = `all-oral-exam-${posting.id}`
              const dateMeta = getDateStatus(posting, todayInTurkey)
              const checklist = storageKey ? posting.sartlar : undefined
              const doneCount = checklist?.filter((_, idx) => checkedItems[`${posting.id}-${idx}`]).length
              return (
                <Fragment key={posting.id}>
                  <tr
                    className={`posting-row ${isExpanded ? 'row-expanded' : ''} ${exam ? 'posting-row-with-score-menu' : ''} ${dateMeta.rowClass}`}
                    onClick={() => setExpandedId(isExpanded ? null : posting.id)}
                  >
                    <td>
                      <div className="institution-cell">
                        <span className={`institution-logo ${posting.logoVariant === 'wordmark' ? 'institution-logo-wordmark' : ''}`} aria-hidden="true">
                          {posting.logo ? (
                            <Image src={posting.logo} alt="" width={posting.logoVariant === 'wordmark' ? 240 : 36} height={posting.logoVariant === 'wordmark' ? 75 : 36} />
                          ) : posting.logoText}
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
                        <PostingScoreCell
                          scores={posting.scores}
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
                        {posting.scores && <li>{posting.scores.length} kadronun kapanışları için puana tıklayın</li>}
                        {exam && <li>Sözlüye çağrı tabanı</li>}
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

                  {scoreExpanded && posting.scores && (
                    <tr className="detail-table-row oral-exam-row" id={scorePanelId}>
                      <td colSpan={8}><InterviewScores scores={posting.scores} /></td>
                    </tr>
                  )}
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
                            {posting.detay && <p>{posting.detay}</p>}
                            {exam && (
                              <>
                                <OralExamLocations exam={exam} />
                                {!checklist && posting.sartlar && (
                                  <section className="posting-detail-section">
                                    <h3>Başvuru şartları</h3>
                                    <ul className="posting-requirements">
                                      {posting.sartlar.map((item) => <li key={item}>{item}</li>)}
                                    </ul>
                                  </section>
                                )}
                                <section className="posting-detail-section">
                                  <h3>Sözlü sınav</h3>
                                  <p>{exam.schedule}</p>
                                </section>
                              </>
                            )}
                            {posting.gorevYerleri && <PostingLocations locations={posting.gorevYerleri} />}
                            {posting.gorevYerleri && !checklist && posting.sartlar && (
                              <section className="posting-detail-section">
                                <h3>Başvuru şartları</h3>
                                <ul className="posting-requirements">
                                  {posting.sartlar.map((item) => <li key={item}>{item}</li>)}
                                </ul>
                              </section>
                            )}
                            {posting.updated && <p>Son güncelleme · {posting.updated}</p>}
                            {checklist && <div className="detail-checklist" onClick={(e) => e.stopPropagation()}>
                              <div className="detail-checklist-header">
                                <span>Şart &amp; Evrak Kontrol Listesi</span>
                                <span>{doneCount}/{checklist.length} hazır</span>
                              </div>
                              <div className="detail-checklist-items">
                                {checklist.map((item, idx) => {
                                  const isChecked = Boolean(checkedItems[`${posting.id}-${idx}`])
                                  return (
                                    <button key={item} type="button" className={`checklist-item ${isChecked ? 'checklist-item-done' : ''}`} onClick={() => toggleChecklistItem(posting.id, idx)} aria-pressed={isChecked}>
                                      {isChecked ? <CheckSquare size={14} /> : <Square size={14} />}
                                      <span>{item}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>}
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

      <TablePagination label={`${title} sayfaları`} {...pagination.controls} />
      <div className="table-bottom">
        {summary && <span><span className="bottom-dot" /> {summary}</span>}
        <span>Son kontrol: {lastChecked}</span>
      </div>

      <PdfPreviewDialog open={Boolean(pdfPreview)} title={pdfPreview?.title ?? ''} pdfUrl={pdfPreview?.url ?? null} onClose={() => setPdfPreview(null)} />
    </section>
  )
}
