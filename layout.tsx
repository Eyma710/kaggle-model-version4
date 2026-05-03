import type { Metadata } from 'next'
import { IBM_Plex_Sans_Arabic } from 'next/font/google'
import './globals.css'

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  weight: ['400', '500', '600', '700'],
  subsets: ['arabic'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'المستشار القانوني المصري الذكي',
  description: 'نظام استشارات قانونية مصري مدعوم بالذكاء الاصطناعي - RAG Powered Legal Assistant',
  keywords: 'قانون مصري، استشارات قانونية، ذكاء اصطناعي، RAG، Egyptian Law',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className={ibmPlexArabic.className}>
        {children}
      </body>
    </html>
  )
}
