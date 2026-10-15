import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import { Suspense } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header, HeaderFallback } from "@/components/layout/Header";
import { SiteAnnouncement } from "@/components/layout/SiteAnnouncement";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { site } from "@/lib/site";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const description =
  "Dengus é streetwear brasileiro em tiragem limitada. Drop 1: camisetas oversized 100% algodão. Seja sem permissão.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.manifesto}`,
    template: `%s — ${site.name}`,
  },
  description,
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
    title: `${site.name} — ${site.manifesto}`,
    description,
    images: [{ url: "/images/gemeas.png", alt: "Drop 1 da Dengus" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${openSans.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only z-[200] bg-brand px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Pular para o conteúdo
        </a>
        <Suspense>
          <SiteAnnouncement>
            <AnnouncementBar />
          </SiteAnnouncement>
        </Suspense>
        <Suspense fallback={<HeaderFallback />}>
          <Header />
        </Suspense>
        <main id="conteudo" className="flex flex-1 flex-col">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
