import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Header from "@/components/news/Header";
import Footer from "@/components/news/Footer";
import HeroSlider from "@/components/news/HeroSlider";
import BreakingStrip from "@/components/news/BreakingStrip";
import CategoryMatrix from "@/components/news/CategoryMatrix";
import SidebarWidgets from "@/components/news/SidebarWidgets";
import AdUnit from "@/components/news/AdUnit";
import { formatTimeAgo } from "@/lib/utils";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    categories,
    breakingNews,
    featuredArticles,
    mostRead,
    opinions,
    poll,
    investigations,
  ] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: "asc" },
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isBreaking: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 10,
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { views: "desc" },
      take: 8,
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isOpinion: true },
      include: {
        author: { select: { name: true, avatar: true, title: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.poll.findFirst({
      where: { isActive: true },
      include: { options: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        category: { slug: "investigations" },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  const homeCategories = categories.filter(
    (c) => c.showOnHome && c.slug !== "investigations" && c.slug !== "opinions"
  );

  const categoryBlocks = await Promise.all(
    homeCategories.map(async (cat) => {
      const articles = await prisma.article.findMany({
        where: { status: "PUBLISHED", categoryId: cat.id },
        select: { id: true, title: true, slug: true, coverImage: true },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 4,
      });
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        articles,
      };
    })
  );

  const navCategories = categories.filter((c) => c.showInNav);

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={navCategories} breakingNews={breakingNews} />

      <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-5 px-4 py-4">
        {/* Top Leaderboard Ad Slot */}
        <AdUnit
          slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP}
          format="horizontal"
          fallback={
            <div className="flex flex-col items-center justify-between gap-2 rounded border border-red-200 bg-gradient-to-r from-[#222222] via-[#2f2f2f] to-[#222222] px-6 py-4 text-white shadow-sm md:flex-row">
              <div className="flex items-center gap-3">
                <span className="rounded bg-[#c90000] px-3 py-1 text-xs font-black">
                  للإعلان
                </span>
                <span className="text-sm font-extrabold">
                  أعلن معنا في وكالة مصر 27 الإخبارية — مساحات إعلانية مميزة 970×90
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm font-black" dir="ltr">
                <a
                  href="tel:01068280897"
                  className="rounded bg-white px-3 py-1 text-[#c90000] transition hover:bg-red-50"
                >
                  01068280897
                </a>
                <a
                  href="tel:01021915555"
                  className="rounded bg-[#c90000] px-3 py-1 text-white transition hover:bg-[#a30000]"
                >
                  01021915555
                </a>
              </div>
            </div>
          }
        />

        {/* Hero 4-Tab Slider + Elevated Trending */}
        <HeroSlider featured={featuredArticles} topTrending={mostRead} />

        {/* Numbered Breaking News Strip */}
        <BreakingStrip items={breakingNews} />

        {/* Main 2-Column Content + Sidebar */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Main Column (8 cols) */}
          <div className="space-y-5 lg:col-span-8">
            {/* Full-Width Featured Investigations Block */}
            {investigations.length > 0 && (
              <section className="overflow-hidden rounded bg-white shadow-sm">
                <div className="flex items-center justify-between bg-[#333333] px-4 py-2 text-white">
                  <h2 className="text-sm font-extrabold">تحقيقات وملفات</h2>
                  <Link
                    href="/category/investigations"
                    className="flex items-center gap-1 text-xs font-bold text-red-300 hover:underline"
                  >
                    <span>المزيد</span>
                    <Plus className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="p-3">
                  {/* Lead Investigation */}
                  <Link
                    href={`/news/${investigations[0].slug}`}
                    className="group grid grid-cols-1 gap-4 rounded bg-[#f4f4f4] p-3 transition hover:bg-[#ececec] sm:grid-cols-12"
                  >
                    <div className="aspect-[16/10] overflow-hidden rounded-sm sm:col-span-5">
                      <img
                        src={investigations[0].coverImage}
                        alt={investigations[0].title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-col justify-center sm:col-span-7">
                      <h3 className="text-base font-extrabold leading-relaxed text-[#c90000]">
                        {investigations[0].title}
                      </h3>
                      {investigations[0].excerpt && (
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600">
                          {investigations[0].excerpt}
                        </p>
                      )}
                      <span className="mt-2 text-[11px] font-semibold text-gray-400">
                        {formatTimeAgo(investigations[0].publishedAt)}
                      </span>
                    </div>
                  </Link>

                  {/* Sub-grid */}
                  {investigations.length > 1 && (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {investigations.slice(1, 3).map((inv) => (
                        <Link
                          key={inv.id}
                          href={`/news/${inv.slug}`}
                          className="group flex items-center gap-3 rounded bg-[#f4f4f4] p-2.5 transition hover:bg-[#ececec]"
                        >
                          <img
                            src={inv.coverImage}
                            alt={inv.title}
                            className="h-16 w-24 shrink-0 rounded-sm object-cover"
                          />
                          <h4 className="line-clamp-2 text-xs font-bold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                            {inv.title}
                          </h4>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 3-Column Category Matrix */}
            <CategoryMatrix blocks={categoryBlocks} />
          </div>

          {/* Sidebar Column (4 cols) */}
          <div className="lg:col-span-4">
            <SidebarWidgets
              mostRead={mostRead}
              opinions={opinions}
              poll={poll}
            />
          </div>
        </div>
      </main>

      <Footer categories={categories} />
    </div>
  );
}
