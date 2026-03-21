import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import '@/styles/globals.css'
import { Toaster } from '@/components/ui/Toaster'
import { defaultMetadata } from '@/lib/seo/metadata'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = defaultMetadata

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={inter.variable}>
        <body className={`${inter.className} min-h-screen bg-zinc-950`}>
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  )
}
