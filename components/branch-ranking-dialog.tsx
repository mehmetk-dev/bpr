'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { BRANCH_RANKING_SAMPLES } from '@/lib/branch-ranking-data'

type RankingRecord = {
  score: number
  rank: number
  personal: boolean
}

function parseScore(value: string) {
  const normalized = value.trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{0,2})?$/.test(normalized)) return null
  const score = Number(normalized)
  return Number.isFinite(score) && score >= 0 && score <= 100 ? score : null
}

function parseRank(value: string) {
  if (!/^\d+$/.test(value.trim())) return null
  const rank = Number(value)
  return Number.isSafeInteger(rank) && rank > 0 ? rank : null
}

function formatScore(score: number) {
  return score.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

type BranchRankingDialogProps = {
  open: boolean
  onClose: () => void
}

export default function BranchRankingDialog({ open, onClose }: BranchRankingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [scoreInput, setScoreInput] = useState('88,36')
  const [rankInput, setRankInput] = useState('532')
  const [personalRecord, setPersonalRecord] = useState({ score: 88.36, rank: 532 })
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const parsedScore = parseScore(scoreInput)
  const parsedRank = parseRank(rankInput)
  const scoreIsValid = parsedScore !== null
  const rankIsValid = parsedRank !== null
  const records = useMemo<RankingRecord[]>(() => [
    ...BRANCH_RANKING_SAMPLES.map((sample) => ({ ...sample, personal: false })),
    { ...personalRecord, personal: true },
  ].sort((first, second) => first.rank - second.rank || second.score - first.score), [personalRecord])

  function updatePersonalRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (parsedScore === null || parsedRank === null) return
    setPersonalRecord({ score: parsedScore, rank: parsedRank })
    setSavedMessage('Sıralaman güncellendi ve listede vurgulandı.')
  }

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
            <span className="rank-dialog-kicker">KPSS · 3249</span>
            <h2 id="branch-rank-title">Branş sıralaması</h2>
            <p id="branch-rank-description">Grup paylaşımlarındaki isimleri çıkardım; yalnızca puan ve branş sırası görünüyor.</p>
          </div>
          <button className="rank-dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Branş sıralaması penceresini kapat">
            <X size={18} />
          </button>
        </header>

        <div className="rank-dialog-scroll">
          <form className="rank-entry-card" onSubmit={updatePersonalRecord}>
            <div className="rank-entry-heading">
              <div>
                <strong>Kendi bilgilerin</strong>
                <span>Puanını ve branş sıranı gir; listede kendi satırın öne çıkar.</span>
              </div>
              <span className="rank-entry-badge">{formatScore(personalRecord.score)} · {personalRecord.rank.toLocaleString('tr-TR')}. sıra</span>
            </div>
            <div className="rank-entry-fields">
              <label className="rank-field" htmlFor="personal-kpss-score">
                <span>KPSS puanın</span>
                <div className="rank-input-wrap">
                  <input
                    id="personal-kpss-score"
                    type="text"
                    inputMode="decimal"
                    value={scoreInput}
                    onChange={(event) => { setScoreInput(event.target.value); setSavedMessage('') }}
                    aria-invalid={!scoreIsValid}
                    aria-describedby="score-field-help"
                    autoFocus
                  />
                  <span>puan</span>
                </div>
                <span className="rank-field-help" id="score-field-help">Örnek: 88,36</span>
                {!scoreIsValid && <span className="rank-field-error">0 ile 100 arasında, en fazla iki ondalık gir.</span>}
              </label>
              <label className="rank-field" htmlFor="personal-branch-rank">
                <span>Branş sıran</span>
                <div className="rank-input-wrap">
                  <input
                    id="personal-branch-rank"
                    type="text"
                    inputMode="numeric"
                    value={rankInput}
                    onChange={(event) => { setRankInput(event.target.value); setSavedMessage('') }}
                    aria-invalid={!rankIsValid}
                    aria-describedby="rank-field-help"
                  />
                  <span>sıra</span>
                </div>
                <span className="rank-field-help" id="rank-field-help">Örnek: 532</span>
                {!rankIsValid && <span className="rank-field-error">1 veya daha büyük tam sayı gir.</span>}
              </label>
              <button className="rank-save-button" type="submit" disabled={!scoreIsValid || !rankIsValid}>Sıralamanı güncelle</button>
            </div>
            {savedMessage && <p className="rank-saved-message" role="status">{savedMessage}</p>}
          </form>

          <div className="rank-list-heading">
            <div>
              <h3>Anonim puan listesi</h3>
              <p>Branş sırasına göre en iyiden başlayarak</p>
            </div>
            <span>{records.length} kayıt</span>
          </div>

          <div className="rank-table-wrap">
            <table className="rank-table">
              <caption className="sr-only">Anonim KPSS puanları ve branş sıralamaları</caption>
              <thead><tr><th scope="col">KPSS puanı</th><th scope="col">Branş sıralaması</th></tr></thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.personal ? 'personal-record' : `${record.score}-${record.rank}`} className={record.personal ? 'rank-personal-row' : undefined}>
                    <td>{formatScore(record.score)}</td>
                    <td><span className="rank-position">{record.rank.toLocaleString('tr-TR')}</span>{record.personal && <span className="rank-self-label">Senin kaydın</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="rank-data-note">Grup tarafından paylaşılan, tutarlı görünen puan-sıra eşleşmeleri gösteriliyor; resmî ÖSYM verisi değildir. 88,45 / 389 ve çelişkili 86 / 933 kayıtları listeye alınmadı.</p>
        </div>
      </div>
    </dialog>
  )
}
