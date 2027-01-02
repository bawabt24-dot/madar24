import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Header from "@/components/news/Header";
import Footer from "@/components/news/Footer";
import SidebarWidgets from "@/components/news/SidebarWidgets";
import AdUnit from "@/components/news/AdUnit";
import {
  formatArabicDateTime,
  estimateReadingMinutes,
} from "@/lib/utils";
import {
  ChevronLeft,
  Clock,
  Eye,
  Tag,
  Share2,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug: decodeURIComponent(slug) },
    select: { title: true, slug: true, excerpt: true, coverImage: true, status: true },
  });
  if (!article || article.status !== "PUBLISHED") {
    return { title: "خبر غير موجود | وكالة مصر 27" };
  }
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://misr27.vercel.app"
  ).replace(/\/$/, "");
  const canonicalUrl = `${siteUrl}/news/${article.slug}`;
  return {
    title: `${article.title} | وكالة مصر 27`,
    description: article.excerpt || article.title,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt || article.title,
      url: canonicalUrl,
      images: [article.coverImage],
      type: "article",
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const article = await prisma.article.findUnique({
    where: { slug: decodedSlug },
    include: {
      category: true,
      author: {
        select: { id: true, name: true, title: true, avatar: true, bio: true },
      },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  // Increment views
  await prisma.article.update({
    where: { id: article.id },
    data: { views: { increment: 1 } },
  });

  const [categories, breakingNews, mostRead, opinions, poll, related] =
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
      prisma.article.findMany({
        where: {
          status: "PUBLISHED",
          categoryId: article.categoryId,
          NOT: { id: article.id },
        },
        select: {
          id: true,
          title: true,
          slug: true,
          coverImage: true,
          publishedAt: true,
        },
        orderBy: [{ publishedAt: "desc" }],
        take: 4,
      }),
    ]);

  const tagsList = article.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const readMins = estimateReadingMinutes(article.content);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://misr27.vercel.app").replace(/\/$/, "");
  const fullArticleUrl = `${siteUrl}/news/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt || article.title,
    image: [article.coverImage.startsWith("http") ? article.coverImage : `${siteUrl}${article.coverImage}`],
    datePublished: (article.publishedAt || article.createdAt).toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: [
      {
        "@type": "Person",
        name: article.author.name,
      },
    ],
    publisher: {
      "@type": "Organization",
      name: "وكالة مصر 27",
      url: siteUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": fullArticleUrl,
    },
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header
        categories={categories.filter((c) => c.showInNav)}
        breakingNews={breakingNews}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Article Main Column (8 cols) */}
          <article className="rounded bg-white p-4 shadow-sm sm:p-6 lg:col-span-8">
            {/* Breadcrumbs */}
            <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-bold text-gray-500">
              <Link href="/" className="hover:text-[#c90000]">
                الرئيسية
              </Link>
              <ChevronLeft className="h-3.5 w-3.5" />
              <Link
                href={`/category/${article.category.slug}`}
                className="text-[#c90000] hover:underline"
              >
                {article.category.name}
              </Link>
            </nav>

            {/* Subtitle / Kicker */}
            {article.subtitle && (
              <div className="mb-1.5 text-sm font-extrabold text-[#c90000]">
                {article.subtitle}
              </div>
            )}

            {/* Main Headline */}
            <h1 className="text-xl font-black leading-snug text-gray-900 sm:text-3xl">
              {article.title}
            </h1>

            {/* Meta Bar */}
            <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-gray-100 pb-3 text-xs font-semibold text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#c90000]" />
                {formatArabicDateTime(article.publishedAt || article.createdAt)}
              </span>
              <span>وقت القراءة: {readMins} دقائق</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-[#c90000]" />
                {(article.views + 1).toLocaleString("ar-EG")} مشاهدة
              </span>
            </div>

            {/* Cover Image + Caption */}
            <figure className="mt-4 overflow-hidden rounded bg-gray-100">
              <img
                src={article.coverImage}
                alt={article.title}
                className="max-h-[460px] w-full object-cover"
              />
              {article.imageCaption && (
                <figcaption className="bg-[#f7f7f7] px-3 py-2 text-center text-xs font-medium text-gray-500">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>

            {/* Social Share Bar */}
            <div className="my-4 flex flex-wrap items-center justify-between gap-3 rounded border border-gray-100 bg-[#f9fafb] px-4 py-2.5">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-gray-700">
                <Share2 className="h-4 w-4 text-[#c90000]" />
                <span>شارك الخبر:</span>
              </span>
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullArticleUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-[#1877f2] px-3 py-1.5 hover:opacity-90"
                >
                  فيسبوك
                </a>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${article.title} - ${fullArticleUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-[#25d366] px-3 py-1.5 hover:opacity-90"
                >
                  واتساب
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(fullArticleUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-black px-3 py-1.5 hover:opacity-80"
                >
                  إكس (X)
                </a>
              </div>
            </div>

            {/* Author Byline */}
            <div className="mb-4 flex items-center gap-3 rounded bg-[#fdf2f2] px-4 py-2.5">
              <img
                src={article.author.avatar || "/images/seed/admin.svg"}
                alt={article.author.name}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#c90000]/30"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#c90000]">
                  <UserCheck className="h-4 w-4" />
                  <span>كتب – {article.author.name}</span>
                </div>
                <div className="text-[11px] font-semibold text-gray-600">
                  {article.author.title}
                </div>
              </div>
            </div>

            {/* In-Article AdSense Slot */}
            <AdUnit
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
              format="auto"
              fallback={null}
            />

            {/* Article Content */}
            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Tags */}
            {tagsList.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                <span className="flex items-center gap-1 text-xs font-extrabold text-gray-600">
                  <Tag className="h-3.5 w-3.5 text-[#c90000]" />
                  <span>الكلمات المفتاحية:</span>
                </span>
                {tagsList.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-700 transition hover:bg-[#c90000] hover:text-white"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Follow on Facebook Banner */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded border border-blue-200 bg-blue-50 px-4 py-3">
              <span className="text-xs font-extrabold text-gray-800 sm:text-sm">
                تابع أخبار وكالة مصر 27 أولاً بأول عبر صفحتنا الرسمية على فيسبوك
              </span>
              <a
                href="https://www.facebook.com/profile.php?id=61598322603502"
                target="_blank"
                rel="noreferrer"
                className="rounded bg-[#1877f2] px-4 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#166fe5]"
              >
                زيارة صفحة فيسبوك
              </a>
            </div>

            {/* Related News (الموضوعات المتعلقة) */}
            {related.length > 0 && (
              <section className="mt-8 border-t-2 border-[#c90000] pt-4">
                <h2 className="mb-4 text-base font-black text-gray-900">
                  الموضوعات المتعلقة
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {related.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/news/${rel.slug}`}
                      className="group flex items-center gap-3 rounded bg-[#f5f5f5] p-2.5 transition hover:bg-[#ececec]"
                    >
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="h-16 w-24 shrink-0 rounded-sm object-cover"
                      />
                      <h3 className="line-clamp-2 text-xs font-bold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                        {rel.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Sidebar (4 cols) */}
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
