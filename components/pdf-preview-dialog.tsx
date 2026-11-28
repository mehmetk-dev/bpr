'use client'

import { useEffect, useRef } from 'react'
import { Download, ExternalLink, FileText, X } from 'lucide-react'

type PdfPreviewDialogProps = {
  open: boolean
  title: string
  pdfUrl: string | null
  onClose: () => void
}

export default function PdfPreviewDialog({ open, title, pdfUrl, onClose }: PdfPreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && pdfUrl && !dialog.open) dialog.showModal()
    if ((!open || !pdfUrl) && dialog.open) dialog.close()
  }, [open, pdfUrl])

  return (
    <dialog
      ref={dialogRef}
      className="pdf-preview-dialog"
      aria-labelledby="pdf-preview-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className="pdf-dialog-shell">
        <header className="pdf-dialog-header">
          <div className="pdf-dialog-title-wrap">
            <span className="pdf-dialog-icon"><FileText size={16} /></span>
            <div>
              <span className="rank-dialog-kicker">RESMÎ İLAN METNİ · PDF</span>
              <h2 id="pdf-preview-title">{title}</h2>
            </div>
          </div>
          <div className="pdf-dialog-actions">
            {pdfUrl && (
              <>
                <a
                  className="detail-apply-link"
                  href={`/ilan-pdf?file=${encodeURIComponent(pdfUrl)}&title=${encodeURIComponent(title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Yeni sekmede aç</span>
                  <ExternalLink size={12} />
                </a>
                <a className="detail-apply-link" href={pdfUrl} download>
                  <span>İndir</span>
                  <Download size={12} />
                </a>
              </>
            )}
          </div>
          <button
            type="button"
            className="rank-dialog-close pdf-dialog-close-btn"
            onClick={() => dialogRef.current?.close()}
            aria-label="PDF penceresini kapat"
            title="Kapat (Esc)"
          >
            <X size={18} />
          </button>
        </header>

        <div className="pdf-frame-wrap">
          {pdfUrl && <iframe src={pdfUrl} title={`${title} Resmî İlan PDF`} className="pdf-frame" />}
        </div>
      </div>
    </dialog>
  )
}
