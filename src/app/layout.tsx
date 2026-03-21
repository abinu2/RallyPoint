import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import '@fontsource-variable/inter'
import '@/styles/globals.css'
import { Toaster } from '@/components/ui/Toaster'
import { defaultMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = defaultMetadata

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignInUrl="/feed"
      afterSignUpUrl="/onboarding"
    >
      <html lang="en">
        <body>
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  )
}
