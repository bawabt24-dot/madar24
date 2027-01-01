import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createArabicSlug } from "@/lib/utils";

interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  sourceName: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRssXml(xml: string, sourceName: string): RssItem[] {
  const items: RssItem[] = [];
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];

  for (const rawItem of itemMatches.slice(0, 6)) {
    const titleMatch = rawItem.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = rawItem.match(/<link>([\s\S]*?)<\/link>/i);
    const dateMatch = rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const descMatch = rawItem.match(/<description>([\s\S]*?)<\/description>/i);

    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : "";
    const link = linkMatch ? linkMatch[1].trim() : "";
    const pubDate = dateMatch ? dateMatch[1].trim() : "";
    const description = descMatch ? decodeHtmlEntities(descMatch[1]) : "";

    if (title && title.length > 12) {
      // Clean trailing " - Reuters" or " - Google News"
      const cleanTitle = title.replace(/\s+-\s+[^-]+$/, "").trim();
      items.push({
        title: cleanTitle || title,
        link,
        pubDate,
        description,
        sourceName,
      });
    }
  }
  return items;
}

async function rewriteWithGeminiIfConfigured(
  item: RssItem
): Promise<{ title: string; excerpt: string; content: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const prompt = `أنت محرر صحفي محترف في بوابة "وكالة مصر 27" الإخبارية.
أعد صياغة الخبر التالي بأسلوب صحفي عربي رصين ومشوق ومناسب للنشر (بدون نسخ حرفي، مع الحفاظ على دقة المعلومات ونسبتها للمصدر: ${item.sourceName}).
العنوان الأصلي: ${item.title}
الملخص: ${item.description}

أعد النتيجة بصيغة JSON فقط بهذا الشكل:
{
  "title": "عنوان صحفي عربي جذاب ومختصر",
  "excerpt": "مقدمة موجزة من سطرين",
  "content": "<p>الفقرة الأولى...</p><h2>تفاصيل الخبر</h2><p>الفقرة الثانية...</p>"
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText);
    if (parsed?.title && parsed?.content) {
      return {
        title: String(parsed.title),
        excerpt: String(parsed.excerpt || parsed.title),
        content: String(parsed.content),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  return handleIngest(req);
}

export async function GET(req: Request) {
  return handleIngest(req);
}

async function handleIngest(req: Request) {
  // Allow either Vercel Cron secret OR logged-in ADMIN/EDITOR
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const isCronAuthorized =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  const currentUser = await getCurrentUser();
  const isUserAuthorized =
    currentUser &&
    (currentUser.role === "ADMIN" || currentUser.role === "EDITOR");

  if (!isCronAuthorized && !isUserAuthorized) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  // Default to autoPublish = true so cron & automated runs publish directly
  let autoPublish = true;
  try {
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      if (body?.autoPublish !== undefined) {
        autoPublish = Boolean(body.autoPublish);
      }
    }
  } catch {
    // ignore
  }

  const feeds = [
    {
      name: "رويترز (Reuters)",
      url: "https://news.google.com/rss/search?q=site:reuters.com+OR+%D8%B1%D9%88%D9%8A%D8%AA%D8%B1%D8%B2&hl=ar&gl=EG&ceid=EG:ar",
      categorySlug: "world",
      coverImage: "/images/news/politics-summit.jpg",
    },
    {
      name: "وكالة أنباء الشرق الأوسط (أ ش أ)",
      url: "https://news.google.com/rss/search?q=%22%D9%88%D9%83%D8%A7%D9%84%D8%A9+%D8%A3%D9%86%D8%A8%D8%A7%D8%A1+%D8%A7%D9%84%D8%B4%D8%B1%D9%82+%D8%A7%D9%84%D8%A3%D9%88%D8%B3%D8%B7%22+OR+%22%D8%A3+%D8%B4+%D8%A3%22&hl=ar&gl=EG&ceid=EG:ar",
      categorySlug: "politics",
      coverImage: "/images/news/economy-bank.jpg",
    },
  ];

  const [categories, adminUser, rotationWriters] = await Promise.all([
    prisma.category.findMany(),
    prisma.user.findFirst({
      where: { role: "ADMIN", isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findMany({
      where: {
        email: {
          in: [
            "islam@madar24.com",
            "sabry@madar24.com",
            "doha@madar24.com",
            "moamen@madar24.com",
          ],
        },
        isActive: true,
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const fallbackAuthorId = currentUser?.id || adminUser?.id;
  if (!fallbackAuthorId || categories.length === 0) {
    return NextResponse.json(
      { error: "لم يتم العثور على حساب محرر أو أقسام" },
      { status: 400 }
    );
  }

  const authorPool =
    rotationWriters.length > 0
      ? rotationWriters.map((w) => w.id)
      : [fallbackAuthorId];
  let authorIndex = 0;

  function detectCategoryAndImage(
    title: string,
    defaultSlug: string,
    defaultImage: string
  ) {
    if (/ذهب|نفط|دولار|بنك|بورصة|أسعار|اقتصاد|فائدة/.test(title)) {
      return {
        slug: "economy",
        image: title.includes("ذهب")
          ? "/images/news/gold-market.jpg"
          : "/images/news/economy-bank.jpg",
      };
    }
    if (/كرة|مباراة|دوري|منتخب|أهلي|زمالك|رياضة/.test(title)) {
      return { slug: "sports", image: "/images/news/sports-stadium.jpg" };
    }
    if (/ذكاء اصطناعي|تكنولوجيا|هاتف|إنترنت|صحة|مستشفى/.test(title)) {
      return { slug: "tech", image: "/images/news/tech-medical.jpg" };
    }
    if (/قطار|طريق|مرور|محافظة|طقس|أمطار/.test(title)) {
      return { slug: "governorates", image: "/images/news/transport-train.jpg" };
    }
    return { slug: defaultSlug, image: defaultImage };
  }

  const catMap = new Map(categories.map((c) => [c.slug, c.id]));
  const fallbackCatId = categories[0].id;

  let createdCount = 0;
  let skippedCount = 0;
  const results: { title: string; source: string; status: string }[] = [];

  for (const feed of feeds) {
    try {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "Madar24-NewsBot/1.0" },
        cache: "no-store",
      });
      if (!res.ok) continue;
      const xml = await res.text();
      const items = parseRssXml(xml, feed.name);

      for (const item of items) {
        // Deduplicate by title prefix
        const titlePrefix = item.title.slice(0, 35);
        const exists = await prisma.article.findFirst({
          where: { title: { contains: titlePrefix } },
          select: { id: true },
        });
        if (exists) {
          skippedCount++;
          continue;
        }

        const aiRewritten = await rewriteWithGeminiIfConfigured(item);
        const finalTitle = aiRewritten?.title || item.title;
        const finalExcerpt =
          aiRewritten?.excerpt ||
          item.description ||
          `متابعة إخبارية نقلاً عن ${feed.name}`;
        const finalContent =
          aiRewritten?.content ||
          `<p>${item.description || item.title}</p>
<h2>تفاصيل المتابعة الإخبارية</h2>
<p>أفادت <strong>${feed.name}</strong> في أحدث تقاريرها الإخبارية بتطورات هذا الملف، حيث تتابع بوابة <strong>وكالة مصر 27</strong> التفاصيل الكاملة أولاً بأول.</p>
<p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${feed.name}</a></p>`;

        const status = autoPublish ? "PUBLISHED" : "PENDING";
        const assignedAuthorId = authorPool[authorIndex % authorPool.length];
        authorIndex++;

        const detected = detectCategoryAndImage(
          finalTitle,
          feed.categorySlug,
          feed.coverImage
        );

        await prisma.article.create({
          data: {
            title: finalTitle,
            subtitle: `متابعة | ${feed.name}`,
            slug: createArabicSlug(finalTitle),
            excerpt: finalExcerpt.slice(0, 260),
            content: finalContent,
            coverImage: detected.image,
            imageCaption: `صورة أرشيفية - ${feed.name}`,
            status,
            isBreaking: autoPublish && createdCount < 2,
            isFeatured: false,
            isOpinion: false,
            tags: `وكالة مصر 27,${feed.name},أخبار اليوم`,
            categoryId: catMap.get(detected.slug) || fallbackCatId,
            authorId: assignedAuthorId,
            publishedAt: autoPublish ? new Date() : null,
          },
        });

        createdCount++;
        results.push({ title: finalTitle, source: feed.name, status });
      }
    } catch (err) {
      console.error(`Feed error (${feed.name}):`, err);
    }
  }

  return NextResponse.json({
    ok: true,
    createdCount,
    skippedCount,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    results,
  });
}
