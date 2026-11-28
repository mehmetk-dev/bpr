import type { Metadata } from 'next'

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
      </main>
    )
  }

  return (
    <main style={{ width: '100vw', height: '100dvh', margin: 0, padding: 0, overflow: 'hidden', background: '#1b2420' }}>
      <iframe
        src={file}
        title={`${title} · Resmî İlan PDF`}
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    </main>
  )
}
