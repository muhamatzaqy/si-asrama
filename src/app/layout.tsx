import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SI-ASRAMA - Sistem Informasi Asrama",
  description:
    "Sistem informasi manajemen asrama terpadu untuk Ma'had Aly & LKIM. Mengelola presensi, perizinan, keuangan, dan pelanggaran secara digital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
