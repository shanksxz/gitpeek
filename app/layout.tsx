import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layouts/app-header";
import { AppProviders } from "@/providers/app-providers";
import { siteConfig } from "@/config/site";
import { SkipLink } from "@/components/layouts/skip-link";
import AppFooter from "@/components/layouts/app-footer";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
};

const fontSans = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontSans.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <AppProviders>
          <div className="flex min-h-dvh flex-col">
            <SkipLink href="#content">Skip to content</SkipLink>
            <Header />
            <main id="content" tabIndex={-1} className="flex w-full flex-1 flex-col outline-none">
              {children}
            </main>
            <AppFooter />
          </div>
        </AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
