import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Bilgisayar Programcılığı KPSS 3249 | PuanPusula',
  description: 'Bilgisayar Programcılığı 3249 KPSS kamu alımları, kontenjanları ve taban puanlarını takip edin.',
  icons: {
    icon: { url: '/puanpusula-icon.svg', type: 'image/svg+xml', sizes: 'any' },
    apple: { url: '/puanpusula-apple-icon.png', sizes: '180x180' },
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
