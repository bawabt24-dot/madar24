import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

interface CategoryArticle {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
}

export interface CategoryBlockData {
  id: string;
  name: string;
  slug: string;
  articles: CategoryArticle[];
}

export default function CategoryMatrix({
  blocks,
}: {
  blocks: CategoryBlockData[];
}) {
  const nonEmpty = blocks.filter((b) => b.articles.length > 0);
  if (nonEmpty.length === 0) return null;

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {nonEmpty.map((block) => {
        const lead = block.articles[0];
        const rest = block.articles.slice(1, 4);

        return (
          <div
            key={block.id}
            className="flex flex-col overflow-hidden rounded bg-white shadow-sm"
          >
            {/* Dark Gray Header Bar */}
            <div className="bg-[#333333] px-3.5 py-2 text-white">
              <Link
                href={`/category/${block.slug}`}
                className="text-sm font-extrabold hover:text-red-300"
              >
                {block.name}
              </Link>
            </div>

            {/* Lead Card (Red Headline) */}
            <Link
              href={`/news/${lead.slug}`}
              className="group block bg-[#f4f4f4] p-2.5 transition hover:bg-[#ececec]"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-sm bg-gray-200">
                <img
                  src={lead.coverImage}
                  alt={lead.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-2 line-clamp-2 text-sm font-extrabold leading-relaxed text-[#c90000]">
                {lead.title}
              </h3>
            </Link>

            {/* Secondary Cards */}
            <div className="flex flex-1 flex-col divide-y divide-white bg-[#f4f4f4] px-2.5 pb-2">
              {rest.map((art) => (
                <Link
                  key={art.id}
                  href={`/news/${art.slug}`}
                  className="group flex items-center gap-2.5 py-2 transition hover:bg-white/60"
                >
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-sm bg-gray-200">
                    <img
                      src={art.coverImage}
                      alt={art.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h4 className="line-clamp-2 text-xs font-bold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                    {art.title}
                  </h4>
                </Link>
              ))}
            </div>

            {/* More Footer */}
            <Link
              href={`/category/${block.slug}`}
              className="flex items-center justify-end gap-1.5 border-t border-gray-200 bg-[#ececec] px-3 py-2 text-xs font-extrabold text-[#c90000] transition hover:bg-[#e2e2e2]"
            >
              <span>المزيد</span>
              <span className="flex h-4 w-4 items-center justify-center bg-[#c90000] text-white">
                <Plus className="h-3 w-3" />
              </span>
            </Link>
          </div>
        );
      })}
    </section>
  );
}
