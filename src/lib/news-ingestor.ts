export interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  sourceName: string;
}

export interface FeedConfig {
  name: string;
  url: string;
  categorySlug: string;
  coverImage: string;
  limit: number;
}

export const TRUSTED_FEEDS: FeedConfig[] = [
  {
    name: "رويترز (Reuters)",
    url: "https://news.google.com/rss/search?q=site:reuters.com+OR+%D8%B1%D9%88%D9%8A%D8%AA%D8%B1%D8%B2&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "world",
    coverImage: "/images/news/politics-summit.jpg",
    limit: 4,
  },
  {
    name: "وكالة أنباء الشرق الأوسط (أ ش أ)",
    url: "https://news.google.com/rss/search?q=%22%D9%88%D9%83%D8%A7%D9%84%D8%A9+%D8%A3%D9%86%D8%A8%D8%A7%D8%A1+%D8%A7%D9%84%D8%B4%D8%B1%D9%82+%D8%A7%D9%84%D8%A3%D9%88%D8%B3%D8%B7%22+OR+%22%D8%A3+%D8%B4+%D8%A3%22&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "politics",
    coverImage: "/images/news/economy-bank.jpg",
    limit: 4,
  },
  {
    name: "بي بي سي عربي (BBC Arabic)",
    url: "https://feeds.bbci.co.uk/arabic/rss.xml",
    categorySlug: "world",
    coverImage: "/images/news/politics-summit.jpg",
    limit: 4,
  },
  {
    name: "فرانس 24 عربي (France 24)",
    url: "https://www.france24.com/ar/rss",
    categorySlug: "world",
    coverImage: "/images/news/politics-summit.jpg",
    limit: 4,
  },
  {
    name: "أخبار الرئاسة والزيارات",
    url: "https://news.google.com/rss/search?q=%22%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3+%D8%B9%D8%A8%D8%AF+%D8%A7%D9%84%D9%81%D8%AA%D8%A7%D8%AD+%D8%A7%D9%84%D8%B3%D9%8A%D8%B3%D9%8A%22+OR+%22%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3+%D8%A7%D9%84%D8%B3%D9%8A%D8%B3%D9%8A%22&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "politics",
    coverImage: "/images/news/politics-summit.jpg",
    limit: 3,
  },
  {
    name: "أسعار الذهب اليوم",
    url: "https://news.google.com/rss/search?q=%22%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1+%D8%A7%D9%84%D8%B0%D9%87%D8%A8+%D8%A7%D9%84%D9%8A%D9%88%D9%85+%D9%81%D9%8A+%D9%85%D8%B5%D8%B1%22&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "economy",
    coverImage: "/images/news/gold-market.jpg",
    limit: 2,
  },
  {
    name: "الطقس والأرصاد اليوم",
    url: "https://news.google.com/rss/search?q=%22%D8%AD%D8%A7%D9%84%D8%A9+%D8%A7%D9%84%D8%B7%D9%82%D8%B3+%D8%A7%D9%84%D9%8A%D9%88%D9%85%22+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "governorates",
    coverImage: "/images/news/transport-train.jpg",
    limit: 2,
  },
  {
    name: "أسعار العملات والخدمات اليومية",
    url: "https://news.google.com/rss/search?q=%22%D8%B3%D8%B9%D8%B1+%D8%A7%D9%84%D8%AF%D9%88%D9%84%D8%A7%D8%B1+%D8%A7%D9%84%D9%8A%D9%88%D9%85%22+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    categorySlug: "economy",
    coverImage: "/images/news/economy-bank.jpg",
    limit: 2,
  },
];

export function decodeHtmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseRssXml(
  xml: string,
  sourceName: string,
  limit = 4
): RssItem[] {
  const items: RssItem[] = [];
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];

  for (const rawItem of itemMatches.slice(0, limit)) {
    const titleMatch = rawItem.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = rawItem.match(/<link>([\s\S]*?)<\/link>/i);
    const dateMatch = rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const descMatch = rawItem.match(/<description>([\s\S]*?)<\/description>/i);

    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : "";
    const link = linkMatch
      ? linkMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim()
      : "";
    const pubDate = dateMatch ? dateMatch[1].trim() : "";
    const description = descMatch ? decodeHtmlEntities(descMatch[1]) : "";

    if (title && title.length > 12) {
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

export async function fetchFullArticleParagraphs(url: string): Promise<string[]> {
  if (!url || url.includes("news.google.com/rss/articles")) {
    return [];
  }
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const html = await res.text();

    // Focus on <article> or <main> if available
    const articleMatch =
      html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
      html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const scope = articleMatch ? articleMatch[1] : html;

    // Strip script/style blocks
    const cleaned = scope
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "");

    const pMatches = cleaned.match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
    const paragraphs: string[] = [];

    for (const p of pMatches) {
      const text = decodeHtmlEntities(p);
      if (
        text.length >= 40 &&
        !text.includes("ملفات تعريف الارتباط") &&
        !text.includes("جميع الحقوق محفوظة") &&
        !text.includes("Cookie")
      ) {
        paragraphs.push(text);
      }
      if (paragraphs.length >= 16) break;
    }

    return paragraphs;
  } catch {
    return [];
  }
}

export function buildDetailedArticleBody(
  item: RssItem,
  fullParagraphs: string[]
): string {
  if (fullParagraphs.length >= 5) {
    const first = fullParagraphs[0];
    const mid = Math.ceil(fullParagraphs.length / 2);
    const part1 = fullParagraphs
      .slice(1, mid)
      .map((p) => `<p>${p}</p>`)
      .join("\n");
    const part2 = fullParagraphs
      .slice(mid)
      .map((p) => `<p>${p}</p>`)
      .join("\n");

    return `<p>${first}</p>
<h2>تفاصيل الحدث والتطورات الميدانية</h2>
${part1}
<h2>قراءة أعمق وتداعيات المشهد</h2>
${part2}
<p>وتواصل غرفة تحرير <strong>وكالة مصر 27 الإخبارية</strong> متابعة التطورات المتلاحقة على مدار الساعة، مع تحديث البيانات فور صدور أي مستجدات رسمية من <a href="${item.link}" target="_blank" rel="noreferrer">${item.sourceName}</a>.</p>`;
  }

  const lead = item.description && item.description.length > 25 ? item.description : item.title;
  const isEconomy = /ذهب|دولار|بنك|بورصة|أسعار|نفط|اقتصاد|فائدة/.test(item.title);
  const isWeather = /طقس|أرصاد|أمطار|حرارة|شبورة/.test(item.title);

  const contextSection = isEconomy
    ? `<p>تكتسب هذه التحركات أهمية بالغة في ظل المتابعة الدقيقة من المستثمرين والمواطنين لحركة الأسواق المحلية والعالمية، حيث ترتبط التغيرات السعرية بشكل مباشر بمستويات العرض والطلب، وتوجهات السياسة النقدية، والتطورات الجيوسياسية الراهنة.</p>
<p>ويرى خبراء الأسواق أن استقرار المؤشرات يتطلب قراءة متأنية للمعطيات اليومية وتجنب القرارات المتسرعة، مع الاعتماد على البيانات الرسمية الصادرة عن البنوك وشعب الذهب والجهات المختصة.</p>`
    : isWeather
    ? `<p>تأتي هذه التوقعات ضمن النشرات الدورية الصادرة لمتابعة التقلبات الجوية الموسمية، حيث تهيب الجهات المعنية بالمواطنين وقائدي المركبات توخي الحذر على الطرق السريعة والزراعية، والالتزام بالإرشادات المرورية وارتداء الملابس المناسبة خاصة خلال ساعات الليل المتأخرة والصباح الباكر.</p>
<p>كما تتابع غرف العمليات في المحافظات حالة الطقس أولاً بأول بالتنسيق مع هيئة الأرصاد الجوية لضمان سرعة التعامل مع أي تغيرات مفاجئة.</p>`
    : `<p>ويحظى هذا الملف بمتابعة واسعة من دوائر صنع القرار والمراقبين الإقليميين والدوليين، نظراً لتأثيراته المباشرة على توازنات المنطقة ومسارات التعاون السياسي والاقتصادي خلال المرحلة الراهنة.</p>
<p>وتشير القراءات الأولية إلى أن الساعات المقبلة قد تشهد تحركات إضافية ومواقف رسمية جديدة توضح ملامح المرحلة القادمة بشكل أكثر تفصيلاً.</p>`;

  return `<p>${lead}</p>
<h2>أبرز تفاصيل الخبر وفق ${item.sourceName}</h2>
<p>كشفت التقارير الإخبارية الواردة عبر <strong>${item.sourceName}</strong> عن المستجدات المتعلقة بـ «${item.title}»، وسط متابعة دقيقة من فرق التحرير في <strong>وكالة مصر 27</strong> للتحقق من كافة الأبعاد والتفاصيل المرتبطة بالحدث.</p>
${contextSection}
<h2>متابعة مستمرة وتوقعات المرحلة المقبلة</h2>
<p>وفي ضوء هذه التطورات، يترقب المتابعون ما ستسفر عنه البيانات الرسمية والتقارير الميدانية اللاحقة، حيث تعمل فرق الرصد في وكالة مصر 27 على تحديث الخبر بكل ما يرد من تصريحات ومؤشرات جديدة.</p>
<p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${item.sourceName}</a></p>`;
}

/**
 * Sensitive topics (President / Army / Armed Forces / Defense)
 * MUST always require manual Editor/Admin approval before publishing.
 */
export function requiresManualApproval(title: string, content: string): boolean {
  const combined = `${title} ${content}`;
  return /الرئيس|السيسي|عبد الفتاح السيسي|رئاسة الجمهورية|الجيش|القوات المسلحة|وزارة الدفاع|المؤسسة العسكرية|عسكري/.test(
    combined
  );
}

export function detectCategoryAndImage(
  title: string,
  defaultSlug: string,
  defaultImage: string
) {
  if (/ذهب|عيار|سبائك|جنيه ذهب/.test(title)) {
    return { slug: "economy", image: "/images/news/gold-market.jpg" };
  }
  if (/نفط|دولار|بنك|بورصة|أسعار|اقتصاد|فائدة|عملات|تمويل/.test(title)) {
    return { slug: "economy", image: "/images/news/economy-bank.jpg" };
  }
  if (/طقس|أرصاد|أمطار|درجات الحرارة|شبورة|قطار|طريق|مرور|محافظة/.test(title)) {
    return { slug: "governorates", image: "/images/news/transport-train.jpg" };
  }
  if (/كرة|مباراة|دوري|منتخب|أهلي|زمالك|رياضة/.test(title)) {
    return { slug: "sports", image: "/images/news/sports-stadium.jpg" };
  }
  if (/ذكاء اصطناعي|تكنولوجيا|هاتف|إنترنت|صحة|مستشفى/.test(title)) {
    return { slug: "tech", image: "/images/news/tech-medical.jpg" };
  }
  return { slug: defaultSlug, image: defaultImage };
}
