'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  ArrowUpDown,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Info,
  Search,
  ShieldAlert,
  Square,
  Trash2,
  X,
} from 'lucide-react'
import {
  MERKEZI_ATAMA_TERMS,
  NITELIK_ACIKLAMALARI,
  type MerkeziCategory,
  type MerkeziRow,
} from '@/lib/merkezi-atama-data'

type SheetTab = 'all' | MerkeziCategory | 'selected'
type SortKey = 'osymKodu' | 'kurum' | 'unvan' | 'il' | 'adet'
type SortDir = 'asc' | 'desc'
type SpecialFilter = 'all' | 'no-card-no-license' | 'card-only' | 'armed' | 'male' | 'female' | 'unisex'

const CART_STORAGE_PREFIX = 'puanpusula-merkezi-cart-'

function getTermStatusMeta(dateStart: string, dateEnd: string, today: string) {
  if (dateEnd < today) {
    return { className: 'expired-label', label: 'Tercih süresi sona erdi' }
  }
  if (dateStart > today) {
    return { className: 'status-label-upcoming', label: 'Yakında başlıyor' }
  }
  return { className: 'status-label-active', label: 'Tercihler açık' }
}

function getBadgeClass(code: string): string {
  const meta = NITELIK_ACIKLAMALARI[code]
  if (code === '3249') return 'merkezi-badge merkezi-badge-3249'
  if (code === '3001') return 'merkezi-badge merkezi-badge-3001'
  if (meta?.tag === 'silah') return 'merkezi-badge merkezi-badge-silah'
  if (meta?.tag === 'kart') return 'merkezi-badge merkezi-badge-kart'
  if (meta?.tag === 'ehliyet') return 'merkezi-badge merkezi-badge-ehliyet'
  if (meta?.tag === 'nakil' || meta?.tag === 'vardiya' || meta?.tag === 'arazi') {
    return 'merkezi-badge merkezi-badge-info'
  }
  return 'merkezi-badge merkezi-badge-neutral'
}

function getSpecialMatches(row: MerkeziRow, filter: SpecialFilter): boolean {
  if (filter === 'all') return true
  if (filter === 'no-card-no-license') return !row.nitelikler.includes('6551') && !row.nitelikler.includes('6514')
  if (filter === 'card-only') return row.nitelikler.includes('6551')
  if (filter === 'armed') return row.nitelikler.includes('7304')
  if (filter === 'male') return row.nitelikler.includes('1101')
  if (filter === 'female') return row.nitelikler.includes('1103')
  if (filter === 'unisex') return !row.nitelikler.includes('1101') && !row.nitelikler.includes('1103')
  return true
}

const trScore = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 5,
  maximumFractionDigits: 5,
})

function csvCell(value: string | number) {
  const str = String(value)
  return `"${str.replace(/"/g, '""')}"`
}

export default function MerkeziAtamaTable({ todayInTurkey }: { todayInTurkey: string }) {
  const [termId, setTermId] = useState(MERKEZI_ATAMA_TERMS[0].id)
  const term = useMemo(
    () => MERKEZI_ATAMA_TERMS.find((item) => item.id === termId) ?? MERKEZI_ATAMA_TERMS[0],
    [termId],
  )

  const [sheet, setSheet] = useState<SheetTab>('all')
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('all')
  const [statu, setStatu] = useState('all')
  const [specialFilter, setSpecialFilter] = useState<SpecialFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('il')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [expandedCode, setExpandedCode] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [selectedCodes, setSelectedCodes] = useState<string[]>([])
  const [limitNotice, setLimitNotice] = useState(false)

  const storageKey = `${CART_STORAGE_PREFIX}${term.id}`

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      setSelectedCodes(raw ? (JSON.parse(raw) as string[]) : [])
    } catch {
      setSelectedCodes([])
    }
  }, [storageKey])

  function updateSelected(next: string[]) {
    setSelectedCodes(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }

  function toggleSelect(code: string) {
    if (selectedCodes.includes(code)) {
      updateSelected(selectedCodes.filter((item) => item !== code))
      setLimitNotice(false)
      return
    }
    if (selectedCodes.length >= term.maxTercih) {
      setLimitNotice(true)
      return
    }
    updateSelected([...selectedCodes, code])
    setLimitNotice(false)
  }

  async function copyOsymCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      window.setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1500)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'adet' ? 'desc' : 'asc')
    }
  }

  function renderSortIcon(key: SortKey) {
    if (sortKey !== key) return <ArrowUpDown size={11} />
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
  }

  const cities = useMemo(
    () => Array.from(new Set(term.rows.map((row) => row.il))).sort((a, b) => a.localeCompare(b, 'tr')),
    [term],
  )
  const statuler = useMemo(
    () => Array.from(new Set(term.rows.map((row) => row.statu))),
    [term],
  )

  const counts = useMemo(() => {
    const sum = (items: MerkeziRow[]) => items.reduce((acc, r) => acc + r.adet, 0)
    const c3249 = term.rows.filter((r) => r.category === '3249')
    const c3001Genel = term.rows.filter((r) => r.category === '3001-genel')
    const c3001Koruma = term.rows.filter((r) => r.category === '3001-koruma')
    return {
      allRows: term.rows.length,
      allQuota: sum(term.rows),
      c3249Rows: c3249.length,
      c3249Quota: sum(c3249),
      c3001GenelRows: c3001Genel.length,
      c3001GenelQuota: sum(c3001Genel),
      c3001KorumaRows: c3001Koruma.length,
      c3001KorumaQuota: sum(c3001Koruma),
    }
  }, [term])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return term.rows
      .filter((row) => {
        if (sheet === 'selected') return selectedCodes.includes(row.osymKodu)
        if (sheet !== 'all' && row.category !== sheet) return false
        return true
      })
      .filter((row) => (city === 'all' ? true : row.il === city))
      .filter((row) => (statu === 'all' ? true : row.statu === statu))
      .filter((row) => getSpecialMatches(row, specialFilter))
      .filter((row) => {
        if (!q) return true
        const nitText = row.nitelikler.map((n) => `${n} ${NITELIK_ACIKLAMALARI[n]?.kisa ?? ''}`).join(' ')
        return `${row.osymKodu} ${row.kurum} ${row.unvan} ${row.il} ${row.ilce} ${row.statu} ${nitText}`
          .toLocaleLowerCase('tr')
          .includes(q)
      })
      .sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1
        if (sortKey === 'adet') return (a.adet - b.adet) * dir
        return String(a[sortKey]).localeCompare(String(b[sortKey]), 'tr') * dir
      })
  }, [term, sheet, selectedCodes, city, statu, specialFilter, query, sortKey, sortDir])

  function exportCsv(rows: MerkeziRow[], suffix: string) {
    const header = ['ÖSYM Kodu', 'SBB No', 'Kurum', 'Statü', 'Ünvan', 'İl', 'İlçe', 'Teşkilat', 'Adet', 'Nitelikler']
    const lines = [
      header.map(csvCell).join(';'),
      ...rows.map((r) =>
        [
          r.osymKodu,
          r.sbbNo,
          r.kurum,
          r.statu,
          r.unvan,
          r.il,
          r.ilce,
          r.teskilat,
          r.adet,
          r.nitelikler.join(', '),
        ]
          .map(csvCell)
          .join(';'),
      ),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `puanpusula-${term.id}-${suffix}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const statusMeta = getTermStatusMeta(term.dateStart, term.dateEnd, todayInTurkey)
  const filteredQuota = filtered.reduce((acc, r) => acc + r.adet, 0)

  return (
    <section className="list-section" aria-label="Merkezi Atamalar kadro listesi">
      <div className="section-heading">
        <div>
          <div className="section-kicker">ÖSYM MERKEZİ YERLEŞTİRME · TABLO-2 (3249 &amp; 3001)</div>
          <h2>Merkezi Atamalar</h2>
        </div>
        <span className="result-count">
          <span>{filtered.length}</span> kadro · <span>{filteredQuota}</span> kişi
        </span>
      </div>

      {/* Dönem seçici (2026/2, ileride 2027/1...) */}
      <div className="excel-quick-actions" style={{ marginBottom: 12 }}>
        {MERKEZI_ATAMA_TERMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`excel-pill-btn ${item.id === term.id ? 'excel-pill-btn-active' : ''}`}
            onClick={() => {
              setTermId(item.id)
              setExpandedCode(null)
              setCity('all')
              setStatu('all')
            }}
          >
            <CalendarDays size={12} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Kılavuz özet kartı */}
      <div className="excel-hero-card">
        <div className="excel-hero-top">
          <div>
            <div className="excel-kicker">
              <CalendarDays size={12} /> {term.label} · {term.puanTuru}
            </div>
            <h2 style={{ fontSize: 18 }}>{term.title}</h2>
            <p>
              Tercih tarihleri: <strong style={{ fontWeight: 700 }}>{term.tarih}</strong> (son gün saat {term.sonSaat}) · En fazla{' '}
              <strong style={{ fontWeight: 700 }}>{term.maxTercih}</strong> tercih.{' '}
              <span className={statusMeta.className} style={{ marginLeft: 4 }}>
                {statusMeta.label}
              </span>
            </p>
          </div>
          <div className="excel-hero-actions">
            <button
              type="button"
              className="excel-pill-btn"
              onClick={() => setGuideOpen((prev) => !prev)}
              aria-expanded={guideOpen}
            >
              <Info size={13} />
              <span>{guideOpen ? 'Kılavuz notlarını gizle' : 'Kılavuz kritik uyarılar'}</span>
            </button>
            <a
              href={term.basvuruUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="excel-export-btn"
              style={{ textDecoration: 'none' }}
            >
              <span>ÖSYM AİS</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {guideOpen && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid rgba(120, 150, 135, 0.25)',
            }}
          >
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, marginBottom: 6 }}>
              <ShieldAlert size={14} /> {term.label} Önemli Kurallar (ÖSYM Kılavuzu)
            </strong>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.65 }}>
              {term.ozetNotlar.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* KPI kartları */}
        <div className="excel-kpi-strip excel-kpi-strip-5">
          <button
            type="button"
            className={`excel-kpi ${sheet === 'all' ? 'excel-kpi-active' : ''}`}
            style={{ textAlign: 'left' }}
            onClick={() => setSheet('all')}
          >
            <span>Toplam (3249 + 3001)</span>
            <strong>{counts.allQuota}</strong>
            <small>{counts.allRows} ÖSYM kodu</small>
          </button>
          <button
            type="button"
            className={`excel-kpi ${sheet === '3249' ? 'excel-kpi-active' : ''}`}
            style={{ textAlign: 'left' }}
            onClick={() => setSheet('3249')}
          >
            <span>3249 Alan Kadroları</span>
            <strong>{counts.c3249Quota}</strong>
            <small>{counts.c3249Rows} ÖSYM kodu</small>
          </button>
          <button
            type="button"
            className={`excel-kpi ${sheet === '3001-genel' ? 'excel-kpi-active' : ''}`}
            style={{ textAlign: 'left' }}
            onClick={() => setSheet('3001-genel')}
          >
            <span>3001 Büro / Destek / Hiz.</span>
            <strong>{counts.c3001GenelQuota}</strong>
            <small>{counts.c3001GenelRows} ÖSYM kodu</small>
          </button>
          <button
            type="button"
            className={`excel-kpi ${sheet === '3001-koruma' ? 'excel-kpi-active' : ''}`}
            style={{ textAlign: 'left' }}
            onClick={() => setSheet('3001-koruma')}
          >
            <span>3001 Koruma &amp; Güvenlik</span>
            <strong>{counts.c3001KorumaQuota}</strong>
            <small>{counts.c3001KorumaRows} ÖSYM kodu (kart şartlı)</small>
          </button>
          <button
            type="button"
            className={`excel-kpi ${sheet === 'selected' ? 'excel-kpi-active' : ''}`}
            style={{ textAlign: 'left' }}
            onClick={() => setSheet('selected')}
          >
            <span>Tercih Sepetim</span>
            <strong>
              {selectedCodes.length}/{term.maxTercih}
            </strong>
            <small>Seçili ÖSYM kodları</small>
          </button>
        </div>
      </div>

      {/* Sekmeler */}
      <div className="excel-sheet-tabs" role="tablist" aria-label="Merkezi atama kategorileri">
        <button
          type="button"
          role="tab"
          aria-selected={sheet === 'all'}
          className={`excel-sheet-tab ${sheet === 'all' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setSheet('all')}
        >
          Tümü <span className="excel-sheet-badge">{counts.allRows}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sheet === '3249'}
          className={`excel-sheet-tab ${sheet === '3249' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setSheet('3249')}
        >
          3249 Kodlular <span className="excel-sheet-badge">{counts.c3249Rows}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sheet === '3001-genel'}
          className={`excel-sheet-tab ${sheet === '3001-genel' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setSheet('3001-genel')}
        >
          3001 Büro / Destek <span className="excel-sheet-badge">{counts.c3001GenelRows}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sheet === '3001-koruma'}
          className={`excel-sheet-tab ${sheet === '3001-koruma' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setSheet('3001-koruma')}
        >
          3001 Koruma &amp; Güv. <span className="excel-sheet-badge">{counts.c3001KorumaRows}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sheet === 'selected'}
          className={`excel-sheet-tab ${sheet === 'selected' ? 'excel-sheet-tab-active' : ''}`}
          onClick={() => setSheet('selected')}
        >
          Sepetim <span className="excel-sheet-badge">{selectedCodes.length}</span>
        </button>
      </div>

      {/* Araç çubuğu */}
      <div className="excel-toolbar excel-toolbar-attached">
        <div className="excel-toolbar-row excel-toolbar-row-4">
          <label className="search-box excel-search">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ÖSYM kodu, kurum, il veya nitelik ara..."
            />
            {query && (
              <button type="button" className="clear-search" onClick={() => setQuery('')} aria-label="Aramayı temizle">
                <X size={13} />
              </button>
            )}
          </label>
          <label className="period-select excel-select">
            <select value={city} onChange={(event) => setCity(event.target.value)} aria-label="İl filtresi">
              <option value="all">Tüm iller</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="period-select excel-select">
            <select value={statu} onChange={(event) => setStatu(event.target.value)} aria-label="Statü filtresi">
              <option value="all">Tüm statüler</option>
              {statuler.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="period-select excel-select">
            <select
              value={specialFilter}
              onChange={(event) => setSpecialFilter(event.target.value as SpecialFilter)}
              aria-label="Özel şart filtresi"
            >
              <option value="all">Tüm özel şartlar</option>
              <option value="no-card-no-license">Kart ve ehliyet istemeyenler</option>
              <option value="card-only">Özel güvenlik kartı isteyenler (6551)</option>
              <option value="armed">Silahlı güvenlik · 21+ yaş (7304)</option>
              <option value="male">Erkek (1101)</option>
              <option value="female">Kadın (1103)</option>
              <option value="unisex">Cinsiyet şartsız</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className="excel-toolbar-meta">
          <div className="excel-quick-actions">
            <button
              type="button"
              className={`excel-pill-btn ${specialFilter === 'no-card-no-license' ? 'excel-pill-btn-active' : ''}`}
              onClick={() =>
                setSpecialFilter((prev) => (prev === 'no-card-no-license' ? 'all' : 'no-card-no-license'))
              }
            >
              Kartsız / Ehliyetsiz
            </button>
            <button
              type="button"
              className={`excel-pill-btn ${specialFilter === 'card-only' ? 'excel-pill-btn-active' : ''}`}
              onClick={() => setSpecialFilter((prev) => (prev === 'card-only' ? 'all' : 'card-only'))}
            >
              Güvenlik Kartı (6551)
            </button>
            <button
              type="button"
              className="excel-pill-btn"
              onClick={() => exportCsv(filtered, sheet)}
              disabled={filtered.length === 0}
            >
              <Download size={12} /> CSV indir
            </button>
            {selectedCodes.length > 0 && (
              <button
                type="button"
                className="excel-pill-btn"
                onClick={() => {
                  updateSelected([])
                  setLimitNotice(false)
                }}
              >
                <Trash2 size={12} /> Sepeti temizle
              </button>
            )}
          </div>
          {limitNotice && (
            <span className="excel-limit-notice">En fazla {term.maxTercih} tercih ekleyebilirsiniz.</span>
          )}
        </div>
      </div>

      {/* Tablo */}
      <div className="excel-table-wrap">
        <table className="excel-table merkezi-table">
          <thead>
            <tr>
              <th className="excel-col-check">SEÇ</th>
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('osymKodu')}>
                  ÖSYM KODU {renderSortIcon('osymKodu')}
                </button>
              </th>
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('kurum')}>
                  KURUM ADI {renderSortIcon('kurum')}
                </button>
              </th>
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('unvan')}>
                  ÜNVAN / STATÜ {renderSortIcon('unvan')}
                </button>
              </th>
              <th>
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('il')}>
                  İL / İLÇE {renderSortIcon('il')}
                </button>
              </th>
              <th className="excel-col-quota">
                <button type="button" className="excel-sort-btn" onClick={() => handleSort('adet')}>
                  ADET {renderSortIcon('adet')}
                </button>
              </th>
              <th>NİTELİKLER &amp; ÖZEL ŞARTLAR</th>
              <th>TABAN PUAN</th>
              <th style={{ width: 32 }}>
                <span className="sr-only">Detay</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const isSelected = selectedCodes.includes(row.osymKodu)
              const isExpanded = expandedCode === row.osymKodu
              const hasCard = row.nitelikler.includes('6551')
              const isArmed = row.nitelikler.includes('7304')
              const hasLicense = row.nitelikler.includes('6514')
              return (
                <Fragment key={row.osymKodu}>
                  <tr
                    className={isSelected ? 'excel-row-selected' : undefined}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setExpandedCode(isExpanded ? null : row.osymKodu)}
                  >
                    <td className="excel-col-check" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className={`excel-check-btn ${isSelected ? 'excel-check-btn-active' : ''}`}
                        onClick={() => toggleSelect(row.osymKodu)}
                        aria-label={
                          isSelected
                            ? `${row.osymKodu} kodunu tercih sepetinden çıkar`
                            : `${row.osymKodu} kodunu tercih sepetine ekle`
                        }
                      >
                        {isSelected ? <CheckSquare size={15} /> : <Square size={15} />}
                      </button>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="excel-sort-btn"
                        style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 11 }}
                        onClick={() => copyOsymCode(row.osymKodu)}
                        title="ÖSYM kodunu kopyala"
                      >
                        <span>{row.osymKodu}</span>
                        {copiedCode === row.osymKodu ? <Check size={12} color="#16a34a" /> : <Copy size={11} />}
                      </button>
                    </td>
                    <td className="excel-cell-place">
                      <strong>{row.kurum}</strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: 650 }}>{row.unvan}</div>
                      <div style={{ fontSize: 10, opacity: 0.72 }}>
                        {row.statu}
                        {row.hizmetSinifi ? ` · ${row.hizmetSinifi}` : ''}
                        {row.derece ? ` · ${row.derece}. der.` : ''}
                      </div>
                    </td>
                    <td className="excel-cell-il">
                      {row.il}
                      {row.ilce && row.ilce !== '-' ? (
                        <div style={{ fontSize: 10, fontWeight: 450, opacity: 0.75 }}>{row.ilce}</div>
                      ) : null}
                    </td>
                    <td className="excel-col-quota">
                      <span className="excel-quota-pill">{row.adet} <small>kişi</small></span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {row.nitelikler
                          .filter((code) => {
                            if (code === '6551' && (row.nitelikler.includes('7303') || row.nitelikler.includes('7304'))) {
                              return false
                            }
                            return true
                          })
                          .map((code) => {
                            const meta = NITELIK_ACIKLAMALARI[code]
                            return (
                              <span
                                key={code}
                                className={getBadgeClass(code)}
                                title={meta ? `${code}: ${meta.detay}` : code}
                              >
                                {code === '3249' || code === '3001' ? code : meta?.kisa ?? code}
                              </span>
                            )
                          })}
                        {!hasCard && !isArmed && !hasLicense && row.category === '3001-genel' && (
                          <span style={{ fontSize: 9.5, opacity: 0.65 }}>Ek belge yok</span>
                        )}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {row.tabanPuan !== null ? (
                        <div className="score-cell-wrap" style={{ alignItems: 'flex-start', gap: 2 }}>
                          <span className="score-badge">
                            <Check size={12} />
                            {trScore.format(row.tabanPuan)}
                          </span>
                          {row.tavanPuan != null && row.tavanPuan !== row.tabanPuan && (
                            <span className="score-ceiling">Tavan: {trScore.format(row.tavanPuan)}</span>
                          )}
                        </div>
                      ) : (
                        <span className="pending-badge">Bekleniyor</span>
                      )}
                    </td>
                    <td>
                      <ChevronRight
                        size={14}
                        style={{
                          transform: isExpanded ? 'rotate(90deg)' : 'none',
                          transition: 'transform .15s ease',
                        }}
                      />
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={9} style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
                          <div style={{ maxWidth: 820 }}>
                            <div style={{ fontWeight: 700, marginBottom: 6 }}>
                              {row.kurum} · {row.unvan} ({row.osymKodu} / SBB: {row.sbbNo})
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11, lineHeight: 1.65 }}>
                              {row.nitelikler.map((code) => (
                                <li key={code}>
                                  <strong>{code}:</strong>{' '}
                                  {NITELIK_ACIKLAMALARI[code]?.detay ?? 'ÖSYM kılavuzunu kontrol ediniz.'}
                                </li>
                              ))}
                              <li>
                                <strong>Teşkilat:</strong> {row.teskilat} · <strong>Kontenjan:</strong> {row.adet} kişi
                              </li>
                              {row.tabanPuan !== null && (
                                <li>
                                  <strong>Yerleştirme Puanı:</strong> En küçük{' '}
                                  <strong>{trScore.format(row.tabanPuan)}</strong>
                                  {row.tavanPuan != null && row.tavanPuan !== row.tabanPuan
                                    ? ` · En büyük ${trScore.format(row.tavanPuan)}`
                                    : ''}
                                </li>
                              )}
                            </ul>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                            <button
                              type="button"
                              className="excel-pill-btn"
                              onClick={() => copyOsymCode(row.osymKodu)}
                            >
                              <Copy size={12} /> {copiedCode === row.osymKodu ? 'Kopyalandı' : 'Kodu kopyala'}
                            </button>
                            <button
                              type="button"
                              className={`excel-pill-btn ${isSelected ? 'excel-pill-btn-active' : ''}`}
                              onClick={() => toggleSelect(row.osymKodu)}
                            >
                              {isSelected ? 'Sepetten çıkar' : 'Sepete ekle'}
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="excel-empty">
                  Bu filtreye uygun kadro bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-bottom">
        <span>
          <span className="bottom-dot" /> Kaynak: ÖSYM KPSS-2026/2 Tablo-2 ve{' '}
          <a
            href="/ilan-pdfleri/kpss-2026-2-onlisans-sonuc.pdf"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'inherit', fontWeight: 650, textDecoration: 'underline' }}
          >
            Yerleştirme Sonuçları PDF
          </a>
        </span>
        <span>Son güncelleme: {term.updated}</span>
      </div>
    </section>
  )
}
