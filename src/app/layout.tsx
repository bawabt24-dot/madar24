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
    process.env.NEXT_PUBLIC_SITE_URL || "https://misr27.vercel.app"
  ),
  title: "وكالة مصر 27 | بوابة إخبارية شاملة على مدار الساعة",
  description:
    "وكالة مصر 27 - تغطية إخبارية عاجلة وشاملة لأخبار مصر والعالم العربي والاقتصاد والرياضة والتكنولوجيا والفن على مدار الساعة.",
  openGraph: {
    siteName: "وكالة مصر 27",
    locale: "ar_EG",
    type: "website",
    images: ["/images/logo.png"],
  },
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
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
