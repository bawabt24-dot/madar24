import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Header from "@/components/news/Header";
import Footer from "@/components/news/Footer";
import SidebarWidgets from "@/components/news/SidebarWidgets";
import { formatTimeAgo } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isBreakingRoute = slug === "breaking";

  const [categories, breakingNews, mostRead, opinions, poll] =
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
    ]);

  const category = isBreakingRoute
    ? { id: "breaking", name: "أخبار عاجلة", slug: "breaking" }
    : categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const articles = await prisma.article.findMany({
    where: isBreakingRoute
      ? { status: "PUBLISHED", isBreaking: true }
      : { status: "PUBLISHED", categoryId: category.id },
    include: {
      author: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 30,
  });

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
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <Link href="/" className="hover:text-white">
                  الرئيسية
                </Link>
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="text-base font-black text-white">
                  {category.name}
                </span>
              </div>
              <span className="rounded bg-[#c90000] px-2.5 py-0.5 text-xs font-bold">
                {articles.length} خبر
              </span>
            </div>

            {articles.length === 0 ? (
              <div className="rounded bg-white p-10 text-center text-sm font-bold text-gray-500 shadow-sm">
                لا توجد أخبار منشورة في هذا القسم حالياً.
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/news/${art.slug}`}
                    className="group grid grid-cols-1 gap-4 rounded bg-white p-3 shadow-sm transition hover:shadow-md sm:grid-cols-12"
                  >
                    <div className="aspect-[16/10] overflow-hidden rounded-sm bg-gray-200 sm:col-span-4">
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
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
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
                            {art.excerpt}
                          </p>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold text-gray-400">
                        <span>بقلم: {art.author.name}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(art.publishedAt || art.createdAt)}</span>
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
