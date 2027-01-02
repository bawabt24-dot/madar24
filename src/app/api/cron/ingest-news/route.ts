import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createArabicSlug, formatArabicDate } from "@/lib/utils";
import {
  TRUSTED_FEEDS,
  parseRssXml,
  fetchFullArticleParagraphs,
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
أعد صياغة الخبر التالي بالكامل بأسلوب صحفي عربي رصين وشامل (من 3 إلى 5 فقرات واضحة مع عنوان فرعي <h2>) مع الحفاظ التام على دقة المعلومات ونسبتها للمصدر (${item.sourceName}).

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

  const bullets = recentArticles
    .slice(0, 5)
    .map((a) => `<li><strong>${a.category.name}:</strong> ${a.title}</li>`)
    .join("\n");

  const title = `التحليل اليومي للمشهد المصري.. أبرز ملفات الاقتصاد والخدمات والشارع — ${todayStr}`;
  const content = `
<p>تقدم <strong>وكالة مصر 27 الإخبارية</strong> قراءة تحليلية يومية لأبرز التطورات التي تشغل الشارع المصري والأسواق اليوم ${todayStr}، بناءً على متابعتها لبيانات الجهات الرسمية والتقارير الدولية.</p>
<h2>أبرز محاور المشهد اليوم</h2>
<ul>
${bullets}
</ul>
<h2>دلالات المشهد الاقتصادي والخدمي</h2>
<p>تشير المتابعات اليومية إلى استمرار التركيز على استقرار الأسواق المحلية ومتابعة تحركات أسعار الذهب والعملات، بالتوازي مع خطط التوسع في المشروعات التنموية والخدمات الرقمية في المحافظات.</p>
<p>وتواصل غرفة تحرير وكالة مصر 27 رصد المستجدات على مدار الساعة وتقديم تقارير محدثة فور صدورها.</p>`.trim();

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

        // Fetch full article text paragraphs from source URL when accessible
        const fullParagraphs = await fetchFullArticleParagraphs(item.link);
        const aiRewritten = await rewriteWithGemini(item, fullParagraphs);

        const finalTitle = aiRewritten?.title || item.title;
        const finalExcerpt =
          aiRewritten?.excerpt ||
          fullParagraphs[0] ||
          item.description ||
          `متابعة إخبارية نقلاً عن ${feed.name}`;

        const formattedBody =
          fullParagraphs.length > 0
            ? `<p>${fullParagraphs[0]}</p><h2>التفاصيل الكاملة</h2>${fullParagraphs
                .slice(1)
                .map((p) => `<p>${p}</p>`)
                .join("\n")}<p>المصدر: <a href="${item.link}" target="_blank" rel="noreferrer">${feed.name}</a></p>`
            : `<p>${item.description || item.title}</p><h2>تفاصيل المتابعة الإخبارية</h2><p>أفادت <strong>${feed.name}</strong> في أحدث تقاريرها الإخبارية بتطورات هذا الملف، حيث تتابع <strong>وكالة مصر 27</strong> المستجدات أولاً بأول.</p><p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${feed.name}</a></p>`;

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

  return NextResponse.json({
    ok: true,
    createdCount,
    pendingApprovalCount,
    skippedCount,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    results,
  });
}
