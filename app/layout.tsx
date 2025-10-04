import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CrewSelect - Automated Internship Screening Platform',
  description: 'Streamlined 4-phase internship screening pipeline with AI-powered assessment tools.',
  keywords: ['internship', 'screening', 'recruitment', 'AI', 'assessment'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen gradient-bg">
          {children}
        </div>
      </body>
    </html>
  )
}
