import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { articleId } = await req.json();
    if (!articleId) {
      return NextResponse.json({ error: "معرف الخبر مطلوب" }, { status: 400 });
    }

    const article = await prisma.article.findUnique({
      where: { id: String(articleId) },
      include: { category: { select: { name: true } } },
    });

    if (!article) {
      return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://misr27.vercel.app"
    ).replace(/\/$/, "");
    const articleUrl = `${siteUrl}/news/${encodeURIComponent(article.slug)}`;
    const message = `${article.title}\n\n${article.excerpt || ""}\n\nالتفاصيل كاملة عبر وكالة مصر 27 الإخبارية:\n${articleUrl}\n\n#وكالة_مصر_27 #${article.category.name.replace(/\s+/g, "_")}`;

    const pageId = process.env.FACEBOOK_PAGE_ID;
    const pageToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
    const webhookUrl = process.env.SOCIAL_WEBHOOK_URL;

    // Option 1: Direct Meta Graph API post if configured
    if (pageId && pageToken) {
      const fbRes = await fetch(
        `https://graph.facebook.com/v21.0/${pageId}/feed`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            link: articleUrl,
            access_token: pageToken,
          }),
        }
      );
      const fbData = await fbRes.json();
      if (!fbRes.ok) {
        return NextResponse.json(
          { error: fbData?.error?.message || "فشل النشر عبر Facebook API" },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        mode: "graph_api",
        postId: fbData.id,
      });
    }

    // Option 2: Zapier / Make Webhook if configured
    if (webhookUrl) {
      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title,
          excerpt: article.excerpt || article.title,
          url: articleUrl,
          image: article.coverImage.startsWith("http")
            ? article.coverImage
            : `${siteUrl}${article.coverImage}`,
          category: article.category.name,
          message,
        }),
      });
      if (!whRes.ok) {
        return NextResponse.json(
          { error: "فشل إرسال الخبر إلى Webhook" },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, mode: "webhook" });
    }

    // Option 3: Return ready-to-share payload + Facebook sharer URL
    return NextResponse.json({
      ok: true,
      mode: "manual_share",
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`,
      message,
    });
  } catch {
    return NextResponse.json(
      { error: "تعذر تجهيز النشر على فيسبوك" },
      { status: 500 }
    );
  }
}
