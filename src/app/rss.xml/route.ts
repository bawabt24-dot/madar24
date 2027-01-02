import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://misr27.vercel.app"
  ).replace(/\/$/, "");

  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    include: { category: { select: { name: true } } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 30,
  });

  const itemsXml = articles
    .map((a) => {
      const link = `${baseUrl}/news/${encodeURIComponent(a.slug)}`;
      const pubDate = (a.publishedAt || a.createdAt).toUTCString();
      const rawImg = a.coverImage || "/images/logo.jpg";
      const imageUrl = rawImg.startsWith("http")
        ? rawImg
        : rawImg.startsWith("data:")
        ? `${baseUrl}/images/logo.jpg`
        : `${baseUrl}${rawImg}`;

      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(a.category.name)}</category>
      <description>${escapeXml(a.excerpt || a.title)}</description>
      <enclosure url="${escapeXml(imageUrl)}" type="image/jpeg" />
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>وكالة مصر 27 الإخبارية</title>
    <link>${baseUrl}</link>
    <description>تغطية إخبارية عاجلة وشاملة على مدار الساعة</description>
    <language>ar-eg</language>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
