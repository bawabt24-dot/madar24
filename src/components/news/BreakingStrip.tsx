import React from "react";
import Link from "next/link";

interface BreakingCard {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  category: { name: string };
}

export default function BreakingStrip({ items }: { items: BreakingCard[] }) {
  const list = items.slice(0, 8);
  if (list.length === 0) return null;

  return (
    <section className="rounded bg-white p-3 shadow-sm">
      {/* Section Header */}
      <div className="mb-3 flex items-center justify-between bg-[#2f2f2f] px-3 py-2 text-white">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#c90000]" />
          <h2 className="text-sm font-extrabold">عاجل مدار 24</h2>
        </div>
        <div className="flex items-center gap-1">
          {list.map((item, idx) => (
            <Link
              key={item.id}
              href={`/news/${item.slug}`}
              className={`flex h-6 w-6 items-center justify-center text-xs font-bold transition ${
                idx === 0
                  ? "bg-[#c90000] text-white"
                  : "bg-[#444] text-gray-200 hover:bg-[#c90000] hover:text-white"
              }`}
            >
              {idx + 1}
            </Link>
          ))}
        </div>
      </div>

      {/* Numbered Photo Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {list.map((item, idx) => (
          <Link
            key={item.id}
            href={`/news/${item.slug}`}
            className="group overflow-hidden rounded border border-gray-100 bg-[#f5f5f5] transition hover:shadow-md"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-200">
              <img
                src={item.coverImage}
                alt={item.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center bg-white text-sm font-black text-[#c90000] shadow">
                {idx + 1}
              </span>
            </div>
            <div className="p-2.5">
              <h3 className="line-clamp-2 text-xs font-bold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                {item.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
