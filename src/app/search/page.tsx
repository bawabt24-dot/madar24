import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Header from "@/components/news/Header";
import Footer from "@/components/news/Footer";
import SidebarWidgets from "@/components/news/SidebarWidgets";
import { formatTimeAgo } from "@/lib/utils";
import { Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  const [categories, breakingNews, mostRead, opinions, poll, results] =
    await Promise.all([
      prisma.category.findMany({ orderBy: { order: "asc" } }),
      prisma.article.findMany({
        where: { status: "PUBLISHED", isBreaking: true },
        select: { id: true, title: true, slug: true },
        orderBy: [{ publishedAt: "desc" }],
        take: 8,
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: {
          id: true,
          title: true,
          slug: true,
          coverImage: true,
          views: true,
        },
        orderBy: { views: "desc" },
        take: 8,
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED", isOpinion: true },
        include: {
          author: { select: { name: true, avatar: true, title: true } },
        },
        orderBy: [{ publishedAt: "desc" }],
        take: 4,
      }),
      prisma.poll.findFirst({
        where: { isActive: true },
        include: { options: true },
      }),
      query
        ? prisma.article.findMany({
            where: {
              status: "PUBLISHED",
              OR: [
                { title: { contains: query } },
                { excerpt: { contains: query } },
                { tags: { contains: query } },
              ],
            },
            include: {
              category: { select: { name: true } },
              author: { select: { name: true } },
            },
            orderBy: [{ publishedAt: "desc" }],
            take: 30,
          })
        : Promise.resolve([]),
    ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories.filter((c) => c.showInNav)}
        breakingNews={breakingNews}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between rounded bg-[#333333] px-4 py-3 text-white">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <Search className="h-4 w-4 text-[#c90000]" />
                <span>
                  {query
                    ? `نتائج البحث عن: "${query}"`
                    : "البحث في أرشيف وكالة مصر 27"}
                </span>
              </div>
              {query && (
                <span className="rounded bg-[#c90000] px-2.5 py-0.5 text-xs font-bold">
                  {results.length} نتيجة
                </span>
              )}
            </div>

            {results.length === 0 ? (
              <div className="rounded bg-white p-10 text-center text-sm font-bold text-gray-500 shadow-sm">
                {query
                  ? "لم يتم العثور على أخبار مطابقة لكلمة البحث."
                  : "اكتب كلمة في شريط البحث أعلاه للوصول إلى الأخبار."}
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((art) => (
                  <Link
                    key={art.id}
                    href={`/news/${art.slug}`}
                    className="group grid grid-cols-1 gap-4 rounded bg-white p-3 shadow-sm transition hover:shadow-md sm:grid-cols-12"
                  >
                    <div className="aspect-[16/10] overflow-hidden rounded-sm bg-gray-200 sm:col-span-4">
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between py-1 sm:col-span-8">
                      <div>
                        <span className="text-[11px] font-extrabold text-[#c90000]">
                          {art.category.name}
                        </span>
                        <h2 className="mt-1 text-base font-extrabold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                          {art.title}
                        </h2>
                        {art.excerpt && (
                          <p className="mt-1.5 line-clamp-2 text-xs text-gray-600">
                            {art.excerpt}
                          </p>
                        )}
                      </div>
                      <div className="mt-2 text-[11px] text-gray-400">
                        بقلم: {art.author.name} •{" "}
                        {formatTimeAgo(art.publishedAt || art.createdAt)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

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
