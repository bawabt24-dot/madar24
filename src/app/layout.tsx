import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://madar24.com"
  ),
  title: "مدار 24 | بوابة إخبارية شاملة على مدار الساعة",
  description:
    "مدار 24 - تغطية إخبارية عاجلة وشاملة لأخبار مصر والعالم العربي والاقتصاد والرياضة والتكنولوجيا والفن على مدار 24 ساعة.",
  openGraph: {
    siteName: "مدار 24",
    locale: "ar_EG",
    type: "website",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen bg-[#f0f1f3] text-[#1f2937] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
