import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TradeVaultProvider } from "@/context/TradeVaultContext";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "TradeVault — Personal Forex & Crypto Trading Terminal",
  description:
    "Pusat analisis, teknik, strategi playbook, fundamental, lab pola candle interaktif, kalkulator risiko, checklist, dan jurnal trading Forex & Crypto.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#080b10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <TradeVaultProvider>
          <AppShell>{children}</AppShell>
        </TradeVaultProvider>
      </body>
    </html>
  );
}
