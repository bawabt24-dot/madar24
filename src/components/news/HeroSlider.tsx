"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Flame, Eye } from "lucide-react";

interface HeroArticle {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  coverImage: string;
  views: number;
  category: { name: string; slug: string };
}

interface HeroSliderProps {
  featured: HeroArticle[];
  topTrending: HeroArticle[];
}

export default function HeroSlider({ featured, topTrending }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = featured.slice(0, 4);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[activeIndex];

  if (!activeSlide) return null;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Main 4-Tab Featured Slider (8 cols) */}
      <div className="overflow-hidden rounded bg-white shadow-sm lg:col-span-8">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Featured Photo + Red Caption Bar */}
          <Link
            href={`/news/${activeSlide.slug}`}
            className="group relative block aspect-[16/10] overflow-hidden bg-gray-900 md:col-span-8 md:aspect-auto md:min-h-[340px]"
          >
            <img
              src={activeSlide.coverImage}
              alt={activeSlide.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute right-3 top-3 rounded bg-[#c90000] px-2.5 py-1 text-xs font-extrabold text-white shadow">
              {activeSlide.category.name}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-[#c90000]/95 px-4 py-3 text-white">
              <h2 className="line-clamp-2 text-base font-extrabold leading-snug sm:text-lg">
                {activeSlide.title}
              </h2>
            </div>
          </Link>

          {/* 4 Stacked Headline Tabs */}
          <div className="flex flex-col divide-y divide-gray-700 bg-[#333333] text-white md:col-span-4">
            {slides.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex flex-1 flex-col justify-center px-3.5 py-3 text-right transition ${
                    isActive
                      ? "bg-[#c90000] text-white"
                      : "bg-[#333333] text-gray-200 hover:bg-[#404040]"
                  }`}
                >
                  <span className="mb-1 text-[10px] font-bold opacity-80">
                    {item.category.name}
                  </span>
                  <span className="line-clamp-2 text-xs font-bold leading-relaxed sm:text-[13px]">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Side Highlight Box (4 cols): Elevated Trending + Ad Slot */}
      <div className="flex flex-col gap-3 lg:col-span-4">
        <div className="flex-1 overflow-hidden rounded bg-white shadow-sm">
          <div className="flex items-center justify-between bg-[#2f2f2f] px-3.5 py-2 text-white">
            <span className="flex items-center gap-1.5 text-sm font-extrabold">
              <Flame className="h-4 w-4 text-[#c90000]" />
              <span>أبرز المتابعات</span>
            </span>
            <span className="rounded bg-[#c90000] px-2 py-0.5 text-[10px] font-bold">
              مباشر
            </span>
          </div>
          <div className="divide-y divide-gray-100 p-2">
            {topTrending.slice(0, 4).map((item, idx) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group flex items-start gap-2.5 py-2.5 transition hover:bg-gray-50"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#f4f4f4] text-xs font-black text-[#c90000] group-hover:bg-[#c90000] group-hover:text-white">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-bold leading-relaxed text-gray-800 group-hover:text-[#c90000]">
                    {item.title}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-gray-400">
                    <Eye className="h-3 w-3" />
                    {item.views.toLocaleString("ar-EG")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
