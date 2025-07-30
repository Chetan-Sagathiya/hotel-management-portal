import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Hotel Management Portal",
  description: "Monitor your hotel performance and upload daily reports",
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Disable Next.js development features in production */}
        {process.env.NODE_ENV === "production" && (
          <style
            dangerouslySetInnerHTML={{
              __html: `
              #__next-build-watcher,
              .__next-dev-overlay,
              .__next-dev-overlay-backdrop,
              [data-nextjs-dialog],
              [data-nextjs-dialog-overlay] {
                display: none !important;
              }
            `,
            }}
          />
        )}
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
