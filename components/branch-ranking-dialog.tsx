'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Award, Search, Sparkles, TrendingDown, Users, X } from 'lucide-react'
import { BRANCH_RANKING_SAMPLES, type BranchRankingSample } from '@/lib/branch-ranking-data'

type RankEstimate =
  | { kind: 'exact'; score: number; rank: number; slopePerPoint: number }
  | {
      kind: 'between'
      score: number
      estimatedRank: number
      upper: BranchRankingSample
      lower: BranchRankingSample
      slopePerPoint: number
    }
  | { kind: 'above'; score: number; estimatedRank: number; boundary: BranchRankingSample; slopePerPoint: number }
  | { kind: 'below'; score: number; estimatedRank: number; boundary: BranchRankingSample; slopePerPoint: number }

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
 * Merges duplicate scores by averaging their ranks and ensures strict
 * descending score order for stable linear interpolation.
 */
function buildMonotonicAnchors(samples: BranchRankingSample[]): BranchRankingSample[] {
  const grouped = new Map<number, number[]>()
  for (const item of samples) {
    const list = grouped.get(item.score) ?? []
    list.push(item.rank)
    grouped.set(item.score, list)
  }

  return Array.from(grouped.entries())
    .map(([score, ranks]) => ({
      score,
      rank: Math.round(ranks.reduce((sum, r) => sum + r, 0) / ranks.length),
    }))
    .sort((a, b) => b.score - a.score)
}

/**
 * Fits an ordinary least squares (OLS) line `rank = m * score + b` on a local
 * window of anchor points to smooth single-sample noise while preserving
 * monotonicity within the bounding interval.
 */
function fitLocalLinearRank(targetScore: number, anchors: BranchRankingSample[], centerIndex: number): { rank: number; slopePerPoint: number } {
  const start = Math.max(0, centerIndex - 1)
  const end = Math.min(anchors.length, centerIndex + 3)
  const window = anchors.slice(start, end)

  const n = window.length
  const meanScore = window.reduce((s, p) => s + p.score, 0) / n
  const meanRank = window.reduce((s, p) => s + p.rank, 0) / n

  let numerator = 0
  let denominator = 0
  for (const p of window) {
    const dx = p.score - meanScore
    numerator += dx * (p.rank - meanRank)
    denominator += dx * dx
  }

  const slope = denominator > 0 ? numerator / denominator : 0
  const intercept = meanRank - slope * meanScore
  const predicted = slope * targetScore + intercept

  return {
    rank: Math.round(predicted),
    slopePerPoint: Math.round(Math.abs(slope)),
  }
}

function estimateRankForScore(targetScore: number, samples: BranchRankingSample[]): RankEstimate | null {
  const anchors = buildMonotonicAnchors(samples)
  if (anchors.length < 2) return null

  const exactIdx = anchors.findIndex((item) => Math.abs(item.score - targetScore) < 0.001)
  if (exactIdx !== -1) {
    const { slopePerPoint } = fitLocalLinearRank(targetScore, anchors, Math.max(0, exactIdx - 1))
    return { kind: 'exact', score: targetScore, rank: anchors[exactIdx].rank, slopePerPoint }
  }

  const highest = anchors[0]
  if (targetScore > highest.score) {
    const { rank, slopePerPoint } = fitLocalLinearRank(targetScore, anchors, 0)
    return {
      kind: 'above',
      score: targetScore,
      estimatedRank: Math.max(1, Math.min(highest.rank, rank)),
      boundary: highest,
      slopePerPoint,
    }
  }

  const lowest = anchors[anchors.length - 1]
  if (targetScore < lowest.score) {
    const { rank, slopePerPoint } = fitLocalLinearRank(targetScore, anchors, anchors.length - 2)
    return {
      kind: 'below',
      score: targetScore,
      estimatedRank: Math.max(lowest.rank, rank),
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
      const linearInterp = Math.round(upper.rank + t * (lower.rank - upper.rank))
      const { slopePerPoint } = fitLocalLinearRank(targetScore, anchors, i)
      const segmentSlope = span > 0 ? Math.round(Math.abs(lower.rank - upper.rank) / span) : slopePerPoint
      return {
        kind: 'between',
        score: targetScore,
        estimatedRank: linearInterp,
        upper,
        lower,
        slopePerPoint: segmentSlope || slopePerPoint,
      }
    }
  }

  return null
}

type BranchRankingDialogProps = {
  open: boolean
  onClose: () => void
}

export default function BranchRankingDialog({ open, onClose }: BranchRankingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const records = useMemo(
    () => [...BRANCH_RANKING_SAMPLES].sort((first, second) => first.rank - second.rank || second.score - first.score),
    [],
  )

  const parsedScore = useMemo(() => parseSearchScore(searchTerm), [searchTerm])
  const rankEstimate = useMemo(
    () => (parsedScore !== null ? estimateRankForScore(parsedScore, BRANCH_RANKING_SAMPLES) : null),
    [parsedScore],
  )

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
            <span className="rank-dialog-kicker">KPSS · 3249 · ANONİM VERİ</span>
            <h2 id="branch-rank-title">Branş sıralaması</h2>
            <p id="branch-rank-description">Grup paylaşımlarındaki isimler gizlenerek yalnızca anonim puan ve branş sırası eşleşmeleri listelenir.</p>
          </div>
          <button className="rank-dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Branş sıralaması penceresini kapat">
            <X size={18} />
          </button>
        </header>

        <div className="rank-dialog-scroll">
          <div className="rank-summary-grid">
            <div className="rank-summary-card rank-summary-card-highlight">
              <span className="rank-summary-label"><Award size={13} /> En yüksek örnek</span>
              <strong>{topRecord ? formatScore(topRecord.score) : '—'}</strong>
              <span>{topRecord ? `${topRecord.rank.toLocaleString('tr-TR')}. sıra` : ''}</span>
            </div>
            <div className="rank-summary-card">
              <span className="rank-summary-label"><TrendingDown size={13} /> En düşük örnek</span>
              <strong>{lowestRecord ? formatScore(lowestRecord.score) : '—'}</strong>
              <span>{lowestRecord ? `${lowestRecord.rank.toLocaleString('tr-TR')}. sıra` : ''}</span>
            </div>
            <div className="rank-summary-card">
              <span className="rank-summary-label"><Users size={13} /> Toplam kayıt</span>
              <strong>{records.length}</strong>
              <span>Anonim paylaşım</span>
            </div>
          </div>

          <div className="rank-search-bar">
            <Search size={15} />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Puan yazıp tahmini sıra gör (örn. 89,10) veya sıra ara..."
              aria-label="Puan veya sıra ara"
            />
            {searchTerm && (
              <button type="button" className="clear-search" onClick={() => setSearchTerm('')} aria-label="Aramayı temizle">
                <X size={13} />
              </button>
            )}
          </div>

          {rankEstimate && (
            <div className="rank-estimate-banner" role="status">
              <span className="rank-estimate-icon"><Sparkles size={15} /></span>
              <div className="rank-estimate-copy">
                {rankEstimate.kind === 'exact' && (
                  <>
                    <strong>{formatScore(rankEstimate.score)} puan → {rankEstimate.rank.toLocaleString('tr-TR')}. sıra</strong>
                    <span>Anonim listede birebir eşleşen kayıt · Bu bölgede 1 puan ≈ {rankEstimate.slopePerPoint.toLocaleString('tr-TR')} sıra</span>
                  </>
                )}
                {rankEstimate.kind === 'between' && (
                  <>
                    <strong>{formatScore(rankEstimate.score)} puan için doğrusal tahmin: ~{rankEstimate.estimatedRank.toLocaleString('tr-TR')}. sıra</strong>
                    <span>
                      {rankEstimate.upper.rank.toLocaleString('tr-TR')}. ({formatScore(rankEstimate.upper.score)}) –{' '}
                      {rankEstimate.lower.rank.toLocaleString('tr-TR')}. ({formatScore(rankEstimate.lower.score)}) aralığı · 1 puan ≈ {rankEstimate.slopePerPoint.toLocaleString('tr-TR')} sıra
                    </span>
                  </>
                )}
                {rankEstimate.kind === 'above' && (
                  <>
                    <strong>{formatScore(rankEstimate.score)} puan için doğrusal tahmin: ~{rankEstimate.estimatedRank.toLocaleString('tr-TR')}. sıra</strong>
                    <span>En yüksek örnekten ({formatScore(rankEstimate.boundary.score)}) yukarıda · 1 puan ≈ {rankEstimate.slopePerPoint.toLocaleString('tr-TR')} sıra</span>
                  </>
                )}
                {rankEstimate.kind === 'below' && (
                  <>
                    <strong>{formatScore(rankEstimate.score)} puan için doğrusal tahmin: ~{rankEstimate.estimatedRank.toLocaleString('tr-TR')}. sıra</strong>
                    <span>En düşük örnekten ({formatScore(rankEstimate.boundary.score)}) aşağıda · 1 puan ≈ {rankEstimate.slopePerPoint.toLocaleString('tr-TR')} sıra</span>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="rank-list-heading">
            <div>
              <h3>Anonim puan listesi</h3>
              <p>Branş sırasına göre en iyiden başlayarak</p>
            </div>
            <span className="rank-list-count">{filteredRecords.length} kayıt</span>
          </div>

          <div className="rank-table-wrap">
            <table className="rank-table">
              <caption className="sr-only">Anonim KPSS puanları ve branş sıralamaları</caption>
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
                    rankEstimate?.kind === 'between' &&
                    (record.rank === rankEstimate.upper.rank || record.rank === rankEstimate.lower.rank)
                  const isExact = rankEstimate?.kind === 'exact' && record.rank === rankEstimate.rank
                  return (
                    <tr
                      key={`${record.score}-${record.rank}`}
                      className={isExact ? 'rank-exact-row' : isNeighbor ? 'rank-neighbor-row' : undefined}
                    >
                      <td>
                        <div className="rank-pos-cell">
                          <span className={`rank-position-badge ${isTopThree ? 'rank-position-top' : ''}`}>
                            #{record.rank.toLocaleString('tr-TR')}
                          </span>
                          {isNeighbor && <span className="rank-neighbor-tag">Sınır</span>}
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
                    <td colSpan={3} className="rank-empty-row">Bu arama veya puan aralığında kayıt bulunamadı.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="rank-data-note">Grup tarafından paylaşılan, tutarlı görünen puan-sıra eşleşmeleri gösteriliyor; resmî ÖSYM verisi değildir. 88,45 / 389 ve çelişkili 86 / 933 kayıtları listeye alınmadı.</p>
        </div>
      </div>
    </dialog>
  )
}
