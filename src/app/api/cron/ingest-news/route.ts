import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createArabicSlug, formatArabicDate } from "@/lib/utils";
import {
  TRUSTED_FEEDS,
  parseRssXml,
  fetchFullArticleDetails,
  buildDetailedArticleBody,
  requiresManualApproval,
  detectCategoryAndImage,
  RssItem,
} from "@/lib/news-ingestor";

async function rewriteWithGemini(
  item: RssItem,
  fullParagraphs: string[]
): Promise<{ title: string; excerpt: string; content: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const rawBody =
    fullParagraphs.length > 0
      ? fullParagraphs.join("\n\n")
      : item.description || item.title;

  try {
    const prompt = `أنت محرر صحفي محترف في "وكالة مصر 27 الإخبارية".
اكتب مقالاً صحفياً متكاملاً ومفصلاً (حوالي 20 إلى 25 سطراً مقسّمة إلى 5-6 فقرات واضحة مع عناوين فرعية <h2>) بناءً على الخبر التالي، مع الحفاظ التام على دقة المعلومات ونسبتها للمصدر (${item.sourceName}).

العنوان الأصلي: ${item.title}
النص المتاح:
${rawBody}

أعد النتيجة بصيغة JSON فقط:
{
  "title": "عنوان صحفي عربي جذاب ومختصر",
  "excerpt": "ملخص موجز من سطرين",
  "content": "<p>...</p><h2>...</h2><p>...</p>"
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

async function buildDailyEgyptAnalysis(
  authorId: string,
  politicsCatId: string
) {
  const todayStr = formatArabicDate(new Date());
  const analysisSlugPrefix = `daily-egypt-analysis-${new Date().toISOString().slice(0, 10)}`;

  const existing = await prisma.article.findFirst({
    where: { slug: { startsWith: analysisSlugPrefix } },
    select: { id: true },
  });
  if (existing) return null;

  const recentArticles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    include: { category: { select: { name: true } } },
    orderBy: [{ publishedAt: "desc" }],
    take: 8,
  });
  if (recentArticles.length === 0) return null;

  const sections = recentArticles
    .slice(0, 5)
    .map(
      (a, idx) =>
        `<h2>${idx + 1}. ${a.category.name}: ${a.title}</h2>\n<p>${a.excerpt || a.title}. وتوضح المتابعات الميدانية في وكالة مصر 27 أن هذا الملف يمثل أحد المحاور الرئيسية التي تتابعها الدوائر الاقتصادية والخدمية اليوم، لما له من انعكاس مباشر على حركة الأسواق واهتمامات المواطنين.</p>`
    )
    .join("\n");

  const title = `التحليل اليومي للمشهد المصري.. قراءة شاملة في أبرز ملفات اليوم — ${todayStr}`;
  const content = `
<p>تقدم <strong>وكالة مصر 27 الإخبارية</strong> قراءة تحليلية يومية موسّعة لأبرز التطورات التي تشغل الشارع المصري والأسواق اليوم ${todayStr}، استناداً إلى متابعة بيانات الجهات الرسمية والتقارير الدولية المعتمدة.</p>
${sections}
<h2>الخلاصة ودلالات المشهد المصري اليوم</h2>
<p>تُظهر القراءة الشاملة لملفات اليوم استمرار الاهتمام الحكومي والمجتمعي بضبط إيقاع الأسواق المحلية، ومتابعة تحركات أسعار الذهب والعملات العالمية، بالتوازي مع رفع درجة الاستعداد الخدمي والمروري في المحافظات لمواجهة التقلبات الجوية الموسمية.</p>
<p>وتواصل غرفة تحرير وكالة مصر 27 رصد كافة المستجدات لحظة بلحظة وتقديم تقارير تحليلية مفصلة على مدار الساعة.</p>`.trim();

  const needsApproval = requiresManualApproval(title, content);
  const status = needsApproval ? "PENDING" : "PUBLISHED";

  const created = await prisma.article.create({
    data: {
      title,
      subtitle: "تحليل يومي | وكالة مصر 27",
      slug: `${analysisSlugPrefix}-${Math.random().toString(36).slice(2, 6)}`,
      excerpt: `قراءة تحليلية يومية لأهم ملفات الشأن المصري والأسواق والخدمات ليوم ${todayStr}.`,
      content,
      coverImage: "/images/news/economy-bank.jpg",
      imageCaption: "التحليل اليومي - وكالة مصر 27",
      status,
      isBreaking: false,
      isFeatured: true,
      isOpinion: true,
      tags: "تحليل يومي,مصر,اقتصاد,سياسة,وكالة مصر 27",
      categoryId: politicsCatId,
      authorId,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  return { title: created.title, source: "التحليل اليومي", status: created.status };
}

export async function POST(req: Request) {
  return handleIngest(req);
}

export async function GET(req: Request) {
  return handleIngest(req);
}

async function handleIngest(req: Request) {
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

  let autoPublish = true;
  let upgradeExisting = false;
  try {
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      if (body?.autoPublish !== undefined) {
        autoPublish = Boolean(body.autoPublish);
      }
      if (body?.upgradeExisting !== undefined) {
        upgradeExisting = Boolean(body.upgradeExisting);
      }
    }
  } catch {
    // ignore
  }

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

  const catMap = new Map(categories.map((c) => [c.slug, c.id]));
  const fallbackCatId = categories[0].id;

  let createdCount = 0;
  let pendingApprovalCount = 0;
  let skippedCount = 0;
  const results: { title: string; source: string; status: string }[] = [];

  for (const feed of TRUSTED_FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "Misr27-NewsBot/2.0" },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const xml = await res.text();
      const items = parseRssXml(xml, feed.name, feed.limit);

      for (const item of items) {
        const titlePrefix = item.title.slice(0, 35);
        const exists = await prisma.article.findFirst({
          where: { title: { contains: titlePrefix } },
          select: { id: true },
        });
        if (exists) {
          skippedCount++;
          continue;
        }

        // Fetch full article text & og:image from source URL when accessible
        const details = await fetchFullArticleDetails(item.link);
        const fullParagraphs = details.paragraphs;
        const aiRewritten = await rewriteWithGemini(item, fullParagraphs);

        const finalTitle = aiRewritten?.title || item.title;
        const finalExcerpt =
          aiRewritten?.excerpt ||
          fullParagraphs[0] ||
          item.description ||
          `متابعة إخبارية نقلاً عن ${feed.name}`;

        const formattedBody = buildDetailedArticleBody(item, fullParagraphs);
        const finalContent = aiRewritten?.content || formattedBody;

        // STRICT RULE: Any news about the President or Army/Armed Forces MUST wait for manual approval!
        const mustHoldForApproval = requiresManualApproval(
          finalTitle,
          finalContent
        );
        const status =
          mustHoldForApproval || !autoPublish ? "PENDING" : "PUBLISHED";

        if (status === "PENDING") {
          pendingApprovalCount++;
        }

        const assignedAuthorId = authorPool[authorIndex % authorPool.length];
        authorIndex++;

        const detected = detectCategoryAndImage(
          finalTitle,
          feed.categorySlug,
          feed.coverImage,
          createdCount
        );
        const finalCoverImage =
          details.ogImage || item.rssImageUrl || detected.image;

        await prisma.article.create({
          data: {
            title: finalTitle,
            subtitle: `متابعة | ${feed.name}`,
            slug: createArabicSlug(finalTitle),
            excerpt: finalExcerpt.slice(0, 260),
            content: finalContent,
            coverImage: finalCoverImage,
            imageCaption: `صورة أرشيفية - ${feed.name}`,
            status,
            isBreaking: status === "PUBLISHED" && createdCount < 2,
            isFeatured: false,
            isOpinion: false,
            tags: `وكالة مصر 27,${feed.name},أخبار اليوم`,
            categoryId: catMap.get(detected.slug) || fallbackCatId,
            authorId: assignedAuthorId,
            publishedAt: status === "PUBLISHED" ? new Date() : null,
          },
        });

        createdCount++;
        results.push({ title: finalTitle, source: feed.name, status });
      }
    } catch (err) {
      console.error(`Feed error (${feed.name}):`, err);
    }
  }

  // Generate Daily Egyptian News Analysis once per day
  const analysisResult = await buildDailyEgyptAnalysis(
    authorPool[0],
    catMap.get("politics") || fallbackCatId
  );
  if (analysisResult) {
    createdCount++;
    results.push(analysisResult);
  }

  let upgradedCount = 0;
  if (upgradeExisting) {
    const allExisting = await prisma.article.findMany({
      include: { category: { select: { slug: true } } },
      orderBy: { createdAt: "desc" },
    });

    const cleanBrand = (s: string | null | undefined) =>
      (s || "")
        .replace(/بوابة مدار 24 الإخبارية/g, "وكالة مصر 27 الإخبارية")
        .replace(/بوابة مدار 24/g, "وكالة مصر 27")
        .replace(/مدار 24/g, "وكالة مصر 27")
        .replace(/MADAR24/gi, "MISR27");

    for (let i = 0; i < allExisting.length; i++) {
      const art = allExisting[i];
      const hasOldBrand =
        /مدار 24|MADAR24/i.test(
          `${art.title} ${art.subtitle || ""} ${art.excerpt || ""} ${art.content} ${art.tags} ${art.imageCaption || ""}`
        );

      if (
        art.content.length < 1100 ||
        art.coverImage.startsWith("/images/") ||
        hasOldBrand
      ) {
        const fakeItem: RssItem = {
          title: cleanBrand(art.title),
          link: "https://misr27.vercel.app",
          pubDate: art.createdAt.toUTCString(),
          description: cleanBrand(art.excerpt || art.title),
          sourceName:
            cleanBrand(art.subtitle?.replace("متابعة | ", "")) || "وكالة مصر 27",
        };
        const richContent =
          art.content.length < 1100
            ? buildDetailedArticleBody(fakeItem, [])
            : cleanBrand(art.content);
        const detected = detectCategoryAndImage(
          art.title,
          art.category.slug,
          art.coverImage,
          i
        );
        const nextCover = art.coverImage.startsWith("/images/")
          ? detected.image
          : art.coverImage;

        await prisma.article.update({
          where: { id: art.id },
          data: {
            title: cleanBrand(art.title),
            subtitle: art.subtitle ? cleanBrand(art.subtitle) : null,
            excerpt: art.excerpt ? cleanBrand(art.excerpt) : null,
            content: richContent,
            tags: cleanBrand(art.tags),
            imageCaption: art.imageCaption ? cleanBrand(art.imageCaption) : null,
            coverImage: nextCover,
          },
        });
        upgradedCount++;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    createdCount,
    upgradedCount,
    pendingApprovalCount,
    skippedCount,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    results,
  });
}
