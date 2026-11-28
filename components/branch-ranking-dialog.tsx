'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Award, GitCompare, Info, Search, Sparkles, TrendingDown, Users, X } from 'lucide-react'
import {
  BRANCH_RANKING_2018_BENCHMARK,
  RANKING_DATASETS,
  type BranchRankingSample,
  type RankingYear,
} from '@/lib/branch-ranking-data'

type ConfidenceLevel = 'exact' | 'high' | 'medium' | 'low'

type RankEstimate = {
  score: number
  estimatedRank: number
  kind: 'exact' | 'between' | 'above' | 'below'
  confidence: ConfidenceLevel
  upper?: BranchRankingSample
  lower?: BranchRankingSample
  boundary?: BranchRankingSample
  slopePerPoint: number
}

function formatScore(score: number) {
  return score.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseSearchScore(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.')
  if (!/^\d{2}(\.\d{1,2})?$|^100(\.0{1,2})?$/.test(cleaned)) return null
  const val = Number(cleaned)
  return Number.isFinite(val) && val >= 40 && val <= 100 ? val : null
}

/**
 * Merges duplicate scores by averaging their ranks and enforces strict
 * descending score + non-decreasing rank monotonicity.
 */
function buildMonotonicAnchors(samples: BranchRankingSample[]): BranchRankingSample[] {
  const grouped = new Map<number, number[]>()
  for (const item of samples) {
    const list = grouped.get(item.score) ?? []
    list.push(item.rank)
    grouped.set(item.score, list)
  }

  const sorted = Array.from(grouped.entries())
    .map(([score, ranks]) => ({
      score,
      rank: Math.round(ranks.reduce((sum, r) => sum + r, 0) / ranks.length),
    }))
    .sort((a, b) => b.score - a.score)

  // Guarantee monotonic ranks so interpolation never inverts
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].rank < sorted[i - 1].rank) {
      sorted[i].rank = sorted[i - 1].rank
    }
  }
  return sorted
}

/**
 * Fits a local log-linear regression `ln(rank) = a * score + b` on an anchor window.
 * Because KPSS branch rank grows approximately exponentially as score drops,
 * log-linear extrapolation remains accurate across wide gaps and never predicts <= 0.
 */
function fitLocalLogLinear(targetScore: number, anchors: BranchRankingSample[], startIdx: number, count = 4) {
  const start = Math.max(0, Math.min(anchors.length - 2, startIdx))
  const window = anchors.slice(start, Math.min(anchors.length, start + count))

  const n = window.length
  const meanScore = window.reduce((s, p) => s + p.score, 0) / n
  const meanLogRank = window.reduce((s, p) => s + Math.log(Math.max(1, p.rank)), 0) / n

  let num = 0
  let den = 0
  for (const p of window) {
    const dx = p.score - meanScore
    num += dx * (Math.log(Math.max(1, p.rank)) - meanLogRank)
    den += dx * dx
  }

  const slopeLog = den > 0 ? num / den : -0.35
  const interceptLog = meanLogRank - slopeLog * meanScore
  const predicted = Math.exp(slopeLog * targetScore + interceptLog)
  const slopePerPoint = Math.round(Math.abs(slopeLog) * predicted)

  return {
    rank: Math.max(1, Math.round(predicted)),
    slopePerPoint,
  }
}

function estimateRankForScore(targetScore: number, samples: BranchRankingSample[]): RankEstimate | null {
  const anchors = buildMonotonicAnchors(samples)
  if (anchors.length < 2) return null

  const exactIdx = anchors.findIndex((item) => Math.abs(item.score - targetScore) < 0.005)
  if (exactIdx !== -1) {
    const { slopePerPoint } = fitLocalLogLinear(targetScore, anchors, Math.max(0, exactIdx - 1))
    return {
      score: targetScore,
      estimatedRank: anchors[exactIdx].rank,
      kind: 'exact',
      confidence: 'exact',
      slopePerPoint,
    }
  }

  const highest = anchors[0]
  if (targetScore > highest.score) {
    const { rank, slopePerPoint } = fitLocalLogLinear(targetScore, anchors, 0)
    return {
      score: targetScore,
      estimatedRank: Math.max(1, Math.min(highest.rank, rank)),
      kind: 'above',
      confidence: targetScore - highest.score <= 1.5 ? 'medium' : 'low',
      boundary: highest,
      slopePerPoint,
    }
  }

  const lowest = anchors[anchors.length - 1]
  if (targetScore < lowest.score) {
    const { rank, slopePerPoint } = fitLocalLogLinear(targetScore, anchors, anchors.length - 3)
    return {
      score: targetScore,
      estimatedRank: Math.max(lowest.rank, rank),
      kind: 'below',
      confidence: lowest.score - targetScore <= 1.5 ? 'medium' : 'low',
      boundary: lowest,
      slopePerPoint,
    }
  }

  for (let i = 0; i < anchors.length - 1; i++) {
    const upper = anchors[i]
    const lower = anchors[i + 1]
    if (upper.score >= targetScore && targetScore >= lower.score) {
      const span = upper.score - lower.score
      const t = span > 0 ? (upper.score - targetScore) / span : 0

      // Use direct linear on tight intervals (<= 1.5 pts), log-linear on wider gaps
      const estimatedRank =
        span <= 1.5
          ? Math.round(upper.rank + t * (lower.rank - upper.rank))
          : Math.round(Math.exp(Math.log(upper.rank) + t * (Math.log(lower.rank) - Math.log(upper.rank))))

      const segmentSlope = span > 0 ? Math.round(Math.abs(lower.rank - upper.rank) / span) : 0
      const confidence: ConfidenceLevel = span <= 1.5 ? 'high' : span <= 4 ? 'medium' : 'low'

      return {
        score: targetScore,
        estimatedRank,
        kind: 'between',
        confidence,
        upper,
        lower,
        slopePerPoint: segmentSlope,
      }
    }
  }

  return null
}

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  exact: 'Birebir kayıt',
  high: 'Yüksek güven',
  medium: 'Orta güven',
  low: 'Geniş aralık kestirimi',
}

type BranchRankingDialogProps = {
  open: boolean
  onClose: () => void
}

export default function BranchRankingDialog({ open, onClose }: BranchRankingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selectedYear, setSelectedYear] = useState<RankingYear>('2026')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const activeDataset = RANKING_DATASETS[selectedYear]

  const records = useMemo(
    () => [...activeDataset.samples].sort((first, second) => first.rank - second.rank || second.score - first.score),
    [activeDataset],
  )

  const parsedScore = useMemo(() => parseSearchScore(searchTerm), [searchTerm])

  const comparison = useMemo(() => {
    if (parsedScore === null) return null
    const est2026 = estimateRankForScore(parsedScore, RANKING_DATASETS['2026'].samples)
    const est2024 = estimateRankForScore(parsedScore, RANKING_DATASETS['2024'].samples)
    const est2022 = estimateRankForScore(parsedScore, RANKING_DATASETS['2022'].samples)
    return {
      score: parsedScore,
      '2026': est2026,
      '2024': est2024,
      '2022': est2022,
    }
  }, [parsedScore])

  const activeEstimate = comparison ? comparison[selectedYear] : null

  const filteredRecords = useMemo(() => {
    const normalizedQuery = searchTerm.trim().replace('.', ',')
    return records.filter((record) => {
      if (!normalizedQuery || parsedScore !== null) return true
      const scoreText = formatScore(record.score)
      const rankText = String(record.rank)
      return scoreText.includes(normalizedQuery) || rankText.includes(normalizedQuery.replace(',', ''))
    })
  }, [records, searchTerm, parsedScore])

  const topRecord = records[0]
  const lowestRecord = records[records.length - 1]
  const minScore = lowestRecord?.score ?? 0
  const maxScore = topRecord?.score ?? 100
  const scoreSpread = Math.max(1, maxScore - minScore)

  const benchmark2022 = estimateRankForScore(BRANCH_RANKING_2018_BENCHMARK.score, RANKING_DATASETS['2022'].samples)
  const benchmark2024 = estimateRankForScore(BRANCH_RANKING_2018_BENCHMARK.score, RANKING_DATASETS['2024'].samples)
  const benchmark2026 = estimateRankForScore(BRANCH_RANKING_2018_BENCHMARK.score, RANKING_DATASETS['2026'].samples)

  return (
    <dialog
      ref={dialogRef}
      className="branch-rank-dialog"
      aria-labelledby="branch-rank-title"
      aria-describedby="branch-rank-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className="rank-dialog-content">
        <header className="rank-dialog-header">
          <div>
            <span className="rank-dialog-kicker">KPSS · 3249 · ÇOK YILLI TAHMİN</span>
            <h2 id="branch-rank-title">Branş sıralaması</h2>
            <p id="branch-rank-description">Bu veriler aday paylaşımlarından derlenen <strong>tahmini sıralamalardır</strong>; resmî ÖSYM verisi değildir. Puan yazarak 2026, 2024 ve 2022 kestirimlerini kıyaslayabilirsiniz.</p>
          </div>
          <button className="rank-dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Branş sıralaması penceresini kapat">
            <X size={18} />
          </button>
        </header>

        <div className="rank-dialog-scroll">
          <div className="rank-estimate-disclaimer" role="note">
            <Info size={14} />
            <span>Buradaki sıralamalar kesin veya resmî ÖSYM sonucu değil; paylaşılan örnek puanlara göre yapılan yaklaşık tahminlerdir.</span>
          </div>
          <div className="rank-year-tabs" role="tablist" aria-label="KPSS Yılı Seçimi">
            {(['2026', '2024', '2022'] as RankingYear[]).map((year) => (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={selectedYear === year}
                className={`rank-year-tab ${selectedYear === year ? 'rank-year-tab-active' : ''}`}
                onClick={() => setSelectedYear(year)}
              >
                <span>{year} KPSS</span>
                <span className="rank-year-count">{RANKING_DATASETS[year].samples.length}</span>
              </button>
            ))}
          </div>

          <div className="rank-summary-grid">
            <div className="rank-summary-card rank-summary-card-highlight">
              <span className="rank-summary-label"><Award size={13} /> {selectedYear} En yüksek</span>
              <strong>{topRecord ? formatScore(topRecord.score) : '—'}</strong>
              <span>{topRecord ? `${topRecord.rank.toLocaleString('tr-TR')}. sıra` : ''}</span>
            </div>
            <div className="rank-summary-card">
              <span className="rank-summary-label"><TrendingDown size={13} /> {selectedYear} En düşük</span>
              <strong>{lowestRecord ? formatScore(lowestRecord.score) : '—'}</strong>
              <span>{lowestRecord ? `${lowestRecord.rank.toLocaleString('tr-TR')}. sıra` : ''}</span>
            </div>
            <div className="rank-summary-card">
              <span className="rank-summary-label"><Users size={13} /> Veri noktası</span>
              <strong>{records.length}</strong>
              <span>{selectedYear} anonim kayıt</span>
            </div>
          </div>

          <div className="rank-search-bar">
            <Search size={15} />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Puan yazıp 2022–2024–2026 karşılaştır (örn. 85,80 veya 89,86)"
              aria-label="Puan veya sıra ara"
            />
            {searchTerm && (
              <button type="button" className="clear-search" onClick={() => setSearchTerm('')} aria-label="Aramayı temizle">
                <X size={13} />
              </button>
            )}
          </div>

          {comparison ? (
            <div className="rank-compare-panel" role="status">
              <div className="rank-compare-head">
                <span className="rank-estimate-icon"><GitCompare size={15} /></span>
                <div>
                  <strong>{formatScore(comparison.score)} puan için yıllar arası branş sırası kestirimi</strong>
                  <span>Sık aralıklarda doğrusal, geniş aralıklarda log-doğrusal (üstel) KPSS eğrisi kullanılır.</span>
                </div>
              </div>
              <div className="rank-compare-grid">
                {(['2026', '2024', '2022'] as RankingYear[]).map((yr) => {
                  const est = comparison[yr]
                  const est24 = comparison['2024']
                  const ratioVs24 =
                    yr === '2026' && est && est24 && est24.estimatedRank > 0
                      ? (est.estimatedRank / est24.estimatedRank).toFixed(1)
                      : null
                  const ratioVs22 =
                    yr === '2026' && est && comparison['2022'] && comparison['2022'].estimatedRank > 0
                      ? (est.estimatedRank / comparison['2022'].estimatedRank).toFixed(1)
                      : null
                  return (
                    <div key={yr} className={`rank-compare-card ${yr === selectedYear ? 'rank-compare-card-active' : ''}`}>
                      <div className="rank-compare-card-top">
                        <span>{yr} KPSS</span>
                        {est && <span className={`rank-conf-pill rank-conf-${est.confidence}`}>{CONFIDENCE_LABEL[est.confidence]}</span>}
                      </div>
                      <strong>{est ? `~${est.estimatedRank.toLocaleString('tr-TR')}. sıra` : '—'}</strong>
                      {est?.kind === 'between' && est.upper && est.lower && (
                        <small>{est.upper.rank}. ({formatScore(est.upper.score)}) – {est.lower.rank}. ({formatScore(est.lower.score)})</small>
                      )}
                      {est?.kind === 'exact' && <small>Birebir örnek · ~{est.slopePerPoint} sıra/puan</small>}
                      {(est?.kind === 'above' || est?.kind === 'below') && est.boundary && (
                        <small>Sınır dışı kestirim (ref: {formatScore(est.boundary.score)} → {est.boundary.rank}.)</small>
                      )}
                      {yr === '2026' && (ratioVs24 || ratioVs22) && (
                        <span className="rank-compare-ratio">
                          <Sparkles size={11} />
                          {ratioVs24 ? `2024’e göre ~${ratioVs24}x` : ''}
                          {ratioVs24 && ratioVs22 ? ' · ' : ''}
                          {ratioVs22 ? `2022’ye göre ~${ratioVs22}x yığılma` : ''}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="rank-benchmark-strip">
              <span className="rank-benchmark-title">Örnek Yığılma Karşılaştırması ({formatScore(BRANCH_RANKING_2018_BENCHMARK.score)} puan):</span>
              <div className="rank-benchmark-pills">
                <span>2018: <strong>{BRANCH_RANKING_2018_BENCHMARK.rank}.</strong></span>
                <span>2022: <strong>{benchmark2022?.estimatedRank.toLocaleString('tr-TR')}.</strong></span>
                <span>2024: <strong>~{benchmark2024?.estimatedRank.toLocaleString('tr-TR')}.</strong></span>
                <span>2026: <strong>~{benchmark2026?.estimatedRank.toLocaleString('tr-TR')}.</strong></span>
              </div>
            </div>
          )}

          <div className="rank-list-heading">
            <div>
              <h3>{selectedYear} Anonim puan listesi</h3>
              <p>{activeDataset.note}</p>
            </div>
            <span className="rank-list-count">{filteredRecords.length} kayıt</span>
          </div>

          <div className="rank-table-wrap">
            <table className="rank-table">
              <caption className="sr-only">{selectedYear} Anonim KPSS puanları ve branş sıralamaları</caption>
              <thead>
                <tr>
                  <th scope="col">Branş sırası</th>
                  <th scope="col">KPSS puanı</th>
                  <th scope="col">Göreceli dağılım</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record, index) => {
                  const widthPercent = Math.max(10, Math.min(100, Math.round(((record.score - minScore) / scoreSpread) * 100)))
                  const isTopThree = !searchTerm && index < 3
                  const isNeighbor =
                    activeEstimate?.kind === 'between' &&
                    (record.rank === activeEstimate.upper?.rank || record.rank === activeEstimate.lower?.rank)
                  const isExact = activeEstimate?.kind === 'exact' && record.rank === activeEstimate.estimatedRank
                  return (
                    <tr
                      key={`${selectedYear}-${record.score}-${record.rank}`}
                      className={isExact ? 'rank-exact-row' : isNeighbor ? 'rank-neighbor-row' : undefined}
                    >
                      <td>
                        <div className="rank-pos-cell">
                          <span className={`rank-position-badge ${isTopThree ? 'rank-position-top' : ''}`}>
                            #{record.rank.toLocaleString('tr-TR')}
                          </span>
                        </div>
                      </td>
                      <td className="rank-score-num">{formatScore(record.score)}</td>
                      <td>
                        <div className="rank-score-bar-track" aria-hidden="true">
                          <div className="rank-score-bar-fill" style={{ width: `${widthPercent}%` }} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={3} className="rank-empty-row">Bu arama için kayıt bulunamadı.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </dialog>
  )
}
