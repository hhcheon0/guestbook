import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '우리 학과 방명록',
  description: '학과/수업/프로젝트 단위로 학생들이 메시지를 남기고 공유하는 방명록 서비스',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  )
}
