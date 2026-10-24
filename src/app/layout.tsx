import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cetiya Aryavamsa — Pusat Informasi, Kebaktian & Dana Paramita",
  description: "Portal resmi Cetiya Aryavamsa. Informasi kegiatan puja bakti, berita umat, dokumentasi kegiatan, dan penyaluran dana paramita yang transparan.",
  icons: {
    icon: "/logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-amber-500/20 selection:text-amber-900 dark:selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
