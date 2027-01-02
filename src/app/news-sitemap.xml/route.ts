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

  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

  const recentArticles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { publishedAt: { gte: twoDaysAgo } },
        { createdAt: { gte: twoDaysAgo } },
      ],
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  const urlNodes = recentArticles
    .map((a) => {
      const loc = `${baseUrl}/news/${encodeURIComponent(a.slug)}`;
      const pubDate = (a.publishedAt || a.createdAt).toISOString();
      return `  <url>
    <loc>${loc}</loc>
    <news:news>
      <news:publication>
        <news:name>وكالة مصر 27</news:name>
        <news:language>ar</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>`;

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
