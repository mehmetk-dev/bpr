import type { Metadata } from 'next'
import { ArrowLeft, ExternalLink, FileDown } from 'lucide-react'

type PdfViewerPageProps = {
  searchParams: Promise<{ file?: string; title?: string }>
}

function getSafePdfPath(rawFile?: string) {
  if (!rawFile || !rawFile.startsWith('/ilan-pdfleri/') || rawFile.includes('..')) {
    return null
  }
  return rawFile
}

export async function generateMetadata({ searchParams }: PdfViewerPageProps): Promise<Metadata> {
  const params = await searchParams
  const title = params.title?.trim() || 'Resmî İlan'
  return {
    title: `${title} · Resmî İlan PDF | PuanPusula`,
  }
}

export default async function PdfViewerPage({ searchParams }: PdfViewerPageProps) {
  const params = await searchParams
  const file = getSafePdfPath(params.file)
  const title = params.title?.trim() || 'Resmî İlan PDF'

  if (!file) {
    return (
      <main style={{ padding: '40px 24px', fontFamily: 'sans-serif', color: '#17352d' }}>
        <h1>PDF bulunamadı</h1>
        <p>Geçerli bir ilan PDF dosyası seçilmedi.</p>
        <a href="/">İlan listesine dön</a>
      </main>
    )
  }

  return (
    <main className="pdf-viewer">
      <header className="pdf-viewer-header">
        <h1>{title}</h1>
        <nav aria-label="PDF işlemleri">
          <a href="/"><ArrowLeft size={16} aria-hidden="true" /> İlan listesi</a>
          <a href={file} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> PDF’yi aç</a>
          <a href={file} download><FileDown size={16} aria-hidden="true" /> İndir</a>
        </nav>
      </header>
      <iframe src={file} title={`${title} · Resmî İlan PDF`} />
    </main>
  )
}
