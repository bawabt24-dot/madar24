import React from "react";
import Link from "next/link";
import InstallAppButton from "./InstallAppButton";

interface FooterCategory {
  id: string;
  name: string;
  slug: string;
}

export default function Footer({ categories }: { categories: FooterCategory[] }) {
  return (
    <footer className="mt-12 w-full">
      {/* Top Promo Strip */}
      <div className="border-t border-gray-200 bg-[#f4f4f4]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row">
          <div className="flex items-center gap-3">
            <span className="rounded bg-[#c90000] px-3 py-1 text-sm font-black text-white">
              MISR27
            </span>
            <p className="text-sm font-bold text-gray-800">
              تابع تغطية وكالة مصر 27 الإخبارية لحظة بلحظة من أي مكان
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-gray-800">
            <InstallAppButton />
            <a
              href="https://www.facebook.com/profile.php?id=61598322603502"
              target="_blank"
              rel="noreferrer"
              className="rounded bg-[#1877f2] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#166fe5]"
            >
              تابعنا على فيسبوك
            </a>
            <span className="text-[#c90000]">للإعلانات والتعاقدات:</span>
            <a
              href="tel:01068280897"
              dir="ltr"
              className="rounded border border-gray-300 bg-white px-3 py-1.5 transition hover:border-[#c90000] hover:text-[#c90000]"
            >
              01068280897
            </a>
            <a
              href="tel:01021915555"
              dir="ltr"
              className="rounded border border-gray-300 bg-white px-3 py-1.5 transition hover:border-[#c90000] hover:text-[#c90000]"
            >
              01021915555
            </a>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="bg-[#363636] text-gray-200">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="وكالة مصر 27"
                className="h-20 w-auto object-contain drop-shadow"
              />
              <div className="text-2xl font-black text-white">
                وكالة <span className="text-[#c90000]">مصر 27</span>
              </div>
            </div>
            <p className="mt-2 text-xs leading-6 text-gray-400">
              وكالة مصر 27 بوابة إخبارية عربية شاملة تقدم الخبر الموثوق والتحليل العميق في
              السياسة والاقتصاد والرياضة والتكنولوجيا على مدار الساعة.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3 border-b border-gray-600 pb-2 text-sm font-bold text-white">
              أقسام وكالة مصر 27
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 md:grid-cols-4">
              <Link href="/category/breaking" className="hover:text-red-400">
                أخبار عاجلة
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="hover:text-red-400"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#222222] text-gray-400">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-3 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} جميع الحقوق محفوظة لوكالة مصر 27 الإخبارية.</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <Link href="/search" className="hover:text-white">
              الأرشيف والبحث
            </Link>
            <Link href="/category/breaking" className="hover:text-white">
              أخبار عاجلة
            </Link>
            <Link href="/privacy" className="hover:text-white">
              سياسة الخصوصية
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
