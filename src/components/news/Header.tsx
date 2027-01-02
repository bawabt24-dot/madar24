"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  Search,
  Calendar,
  Clock,
  Megaphone,
  ChevronDown,
  Menu,
  X,
  Phone,
} from "lucide-react";

interface NavCategory {
  id: string;
  name: string;
  slug: string;
}

interface BreakingItem {
  id: string;
  title: string;
  slug: string;
}

interface HeaderProps {
  categories: NavCategory[];
  breakingNews: BreakingItem[];
}

export default function Header({ categories, breakingNews }: HeaderProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [nowStr, setNowStr] = useState<{ date: string; time: string }>({
    date: "",
    time: "",
  });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowStr({
        date: new Intl.DateTimeFormat("ar-EG", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(now),
        time: new Intl.DateTimeFormat("ar-EG", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(now),
      });
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (breakingNews.length <= 1) return;
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % breakingNews.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [breakingNews.length]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const primaryCats = categories.slice(0, 9);
  const extraCats = categories.slice(9);

  return (
    <header className="w-full bg-white shadow-sm">
      {/* Tier 1: Top Utility Bar */}
      <div className="border-b border-gray-200 bg-[#f8f9fa] text-xs text-gray-700">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-extrabold text-gray-900 hover:text-[#c90000]"
            >
              وكالة <span className="text-[#c90000]">مصر 27</span>
            </Link>
            <span className="hidden items-center gap-2 text-gray-700 sm:inline-flex">
              <Megaphone className="h-3.5 w-3.5 text-[#c90000]" />
              <span className="font-bold">للإعلان:</span>
              <a
                href="tel:01068280897"
                dir="ltr"
                className="font-extrabold text-[#c90000] hover:underline"
              >
                01068280897
              </a>
              <span className="text-gray-400">|</span>
              <a
                href="tel:01021915555"
                dir="ltr"
                className="font-extrabold text-[#c90000] hover:underline"
              >
                01021915555
              </a>
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] sm:text-xs">
            {nowStr.date && (
              <>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#c90000]" />
                  <span>{nowStr.date}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#c90000]" />
                  <span>{nowStr.time}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tier 2: Sticky Primary Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-[#2f2f2f] text-white shadow-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4">
          <div className="flex items-center overflow-x-auto">
            <Link
              href="/"
              className="flex items-center gap-1.5 bg-[#c90000] px-3.5 py-2.5 text-sm font-bold text-white transition hover:bg-[#a30000]"
            >
              <Home className="h-4 w-4" />
              <span>الرئيسية</span>
            </Link>
            <Link
              href="/category/breaking"
              className="whitespace-nowrap px-3 py-2.5 text-sm font-bold text-red-400 transition hover:bg-[#3d3d3d] hover:text-white"
            >
              عاجل
            </Link>
            {primaryCats.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="hidden whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-gray-100 transition hover:bg-[#3d3d3d] hover:text-white lg:block"
              >
                {cat.name}
              </Link>
            ))}

            {extraCats.length > 0 && (
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className="flex items-center gap-1 px-3 py-2.5 text-sm font-semibold text-gray-100 transition hover:bg-[#3d3d3d]"
                >
                  <span>المزيد</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {moreOpen && (
                  <div
                    onMouseLeave={() => setMoreOpen(false)}
                    className="absolute left-0 top-full z-50 min-w-[180px] rounded-b bg-[#2f2f2f] py-1 shadow-xl ring-1 ring-black/20"
                  >
                    {extraCats.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-100 hover:bg-[#c90000]"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded p-2 text-white hover:bg-[#3d3d3d] lg:hidden"
            aria-label="القائمة"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-gray-700 bg-[#262626] px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded bg-[#333] px-3 py-2 text-center text-sm font-semibold text-gray-100 hover:bg-[#c90000]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Tier 3: Masthead & Editorial Leadership */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-4 py-4 md:flex-row">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="وكالة مصر 27 الإخبارية"
              className="h-24 w-auto object-contain sm:h-28"
            />
            <div>
              <div className="text-2xl font-black leading-none text-gray-900 sm:text-3xl">
                وكالة <span className="text-[#c90000]">مصر 27</span>
              </div>
              <div className="mt-1 text-[11px] font-semibold text-gray-500">
                بوابة إخبارية مستقلة على مدار الساعة
              </div>
            </div>
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-4 text-center text-xs sm:gap-6 sm:text-sm">
            <div>
              <div className="font-bold text-[#c90000]">رئيس مجلس الإدارة</div>
              <div className="font-extrabold text-gray-800">محمد حمزة</div>
            </div>
            <div className="h-8 w-px bg-gray-200" />
            <div>
              <div className="font-bold text-[#c90000]">رئيس التحرير</div>
              <div className="font-extrabold text-gray-800">عمرو الشناوي</div>
            </div>
            <div className="h-8 w-px bg-gray-200" />
            <div>
              <div className="font-bold text-[#c90000]">مدير التحرير</div>
              <div className="font-extrabold text-gray-800">إسلام عصام</div>
            </div>
          </div>

          <div className="hidden flex-col items-center justify-center rounded border border-red-200 bg-gradient-to-l from-[#fff5f5] to-white px-4 py-2 text-center shadow-xs md:flex">
            <div className="text-[11px] font-black text-[#c90000]">
              احجز مساحتك الإعلانية على وكالة مصر 27
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs font-extrabold text-gray-900" dir="ltr">
              <a href="tel:01068280897" className="inline-flex items-center gap-1 hover:text-[#c90000]">
                <Phone className="h-3 w-3 text-[#c90000]" />
                01068280897
              </a>
              <span className="text-gray-300">|</span>
              <a href="tel:01021915555" className="inline-flex items-center gap-1 hover:text-[#c90000]">
                <Phone className="h-3 w-3 text-[#c90000]" />
                01021915555
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Tier 4: Breaking News Ticker & Search */}
      <div className="bg-[#262626] text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-stretch justify-between gap-2 px-4 py-2 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="shrink-0 rounded bg-[#c90000] px-2.5 py-1 text-xs font-extrabold tracking-wide text-white">
              تيكرز عاجل
            </span>
            <div className="min-w-0 flex-1 overflow-hidden">
              {breakingNews.length > 0 ? (
                <Link
                  href={`/news/${breakingNews[tickerIndex]?.slug}`}
                  className="block truncate text-sm font-semibold text-gray-100 transition hover:text-red-400"
                >
                  {breakingNews[tickerIndex]?.title}
                </Link>
              ) : (
                <span className="text-sm text-gray-400">
                  أهلاً بكم في وكالة مصر 27 الإخبارية
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="https://www.facebook.com/profile.php?id=61598322603502"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded bg-[#1877f2] px-2.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#166fe5]"
              title="تابع وكالة مصر 27 على فيسبوك"
            >
              <span>فيسبوك</span>
            </a>

            <form
              onSubmit={handleSearch}
              className="flex items-center overflow-hidden rounded bg-[#383838]"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الأخبار..."
                className="w-full bg-transparent px-3 py-1.5 text-xs text-white placeholder-gray-400 focus:outline-none md:w-48"
              />
              <button
                type="submit"
                className="flex items-center gap-1 bg-[#c90000] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#a30000]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>بحث</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
