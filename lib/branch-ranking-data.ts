export type BranchRankingSample = {
  score: number
  rank: number
}

export type RankingYear = '2026' | '2024' | '2022'

export const BRANCH_RANKING_SAMPLES: BranchRankingSample[] = [
  { score: 96.7, rank: 10 },
  { score: 96.67, rank: 13 },
  { score: 95.85, rank: 23 },
  { score: 94.3, rank: 50 },
  { score: 94.25, rank: 54 },
  { score: 94.18, rank: 57 },
  { score: 93.95, rank: 63 },
  { score: 93.82, rank: 67 },
  { score: 93.6, rank: 75 },
  { score: 93.5, rank: 82 },
  { score: 92.8, rank: 110 },
  { score: 92.2, rank: 148 },
  { score: 91.8, rank: 166 },
  { score: 91.6, rank: 172 },
  { score: 91.5, rank: 180 },
  { score: 91.5, rank: 182 },
  { score: 91, rank: 213 },
  { score: 90.5, rank: 272 },
  { score: 90.3, rank: 298 },
  { score: 89.84, rank: 349 },
  { score: 89.65, rank: 368 },
  { score: 88.69, rank: 484 },
  { score: 88.5, rank: 509 },
  { score: 88.36, rank: 532 },
  { score: 88, rank: 555 },
  { score: 87.5, rank: 653 },
  { score: 87.44, rank: 672 },
  { score: 87, rank: 732 },
  { score: 86.6, rank: 831 },
  { score: 86, rank: 887 },
  { score: 84.6, rank: 1348 },
  { score: 83.8, rank: 1653 },
  { score: 83.25, rank: 1887 },
  { score: 82.54, rank: 2200 },
  { score: 81, rank: 2988 },
  { score: 80.81, rank: 3092 },
  { score: 78.89, rank: 4432 },
]

export const BRANCH_RANKING_2024: BranchRankingSample[] = [
  { score: 94.54, rank: 13 },
  { score: 92.44, rank: 39 },
  { score: 89.86, rank: 99 },
  { score: 86.7, rank: 278 },
  { score: 85.8, rank: 359 },
  { score: 85.8, rank: 400 },
  { score: 84.23, rank: 554 },
  { score: 82.78, rank: 738 },
  { score: 82.26, rank: 890 },
  { score: 81, rank: 1116 },
]

export const BRANCH_RANKING_2022: BranchRankingSample[] = [
  { score: 94, rank: 15 },
  { score: 92.82, rank: 25 },
  { score: 85.65, rank: 249 },
  { score: 82.81, rank: 508 },
  { score: 82.3, rank: 560 },
]

export const BRANCH_RANKING_2018_BENCHMARK: BranchRankingSample = {
  score: 82.3,
  rank: 350,
}

export const RANKING_DATASETS: Record<RankingYear, { label: string; samples: BranchRankingSample[]; note: string }> = {
  '2026': {
    label: '2026 KPSS',
    samples: BRANCH_RANKING_SAMPLES,
    note: '37 paylaşım · 78,89 – 96,70 puan aralığı (yüksek yoğunluk)',
  },
  '2024': {
    label: '2024 KPSS',
    samples: BRANCH_RANKING_2024,
    note: '10 paylaşım · 81,00 – 94,54 puan aralığı (85,80’de 359 ve 400 bildirimleri ortalanır)',
  },
  '2022': {
    label: '2022 KPSS',
    samples: BRANCH_RANKING_2022,
    note: '5 paylaşım · 82,30 – 94,00 puan aralığı (85,65–92,82 arası boşlukta üstel kestirim)',
  },
}
