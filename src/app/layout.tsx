import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { config, getThemeCssVariables } from '@/lib/config'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: `Sign in - ${config.appName}`,
  description: `Authentication for ${config.appName}`,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={config.theme.darkMode ? 'dark' : ''} suppressHydrationWarning>
      <head>
        <link rel="icon" href={config.faviconUrl} />
        <style dangerouslySetInnerHTML={{ __html: getThemeCssVariables() }} />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
