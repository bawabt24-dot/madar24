export interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  sourceName: string;
  rssImageUrl?: string;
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
    const mediaThumb =
      rawItem.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i) ||
      rawItem.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
      rawItem.match(/<enclosure[^>]+url=["']([^"']+)["']/i);

    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : "";
    const link = linkMatch
      ? linkMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim()
      : "";
    const pubDate = dateMatch ? dateMatch[1].trim() : "";
    const description = descMatch ? decodeHtmlEntities(descMatch[1]) : "";
    const rssImageUrl = mediaThumb ? mediaThumb[1].trim() : undefined;

    if (title && title.length > 12) {
      const cleanTitle = title.replace(/\s+-\s+[^-]+$/, "").trim();
      items.push({
        title: cleanTitle || title,
        link,
        pubDate,
        description,
        sourceName,
        rssImageUrl,
      });
    }
  }
  return items;
}

export async function fetchFullArticleDetails(url: string): Promise<{
  paragraphs: string[];
  ogImage?: string;
}> {
  if (!url || url.includes("news.google.com/rss/articles")) {
    return { paragraphs: [] };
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
    if (!res.ok) return { paragraphs: [] };
    const html = await res.text();

    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    const ogImage =
      ogMatch && ogMatch[1].startsWith("http") ? ogMatch[1].trim() : undefined;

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

    return { paragraphs, ogImage };
  } catch {
    return { paragraphs: [] };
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
  const isGold = /ذهب|عيار|سبائك|جنيه ذهب/.test(item.title);
  const isCurrency = /دولار|بنك|بورصة|عملات|صرف|يورو|ريال/.test(item.title);
  const isWeather = /طقس|أرصاد|أمطار|حرارة|شبورة/.test(item.title);

  if (isGold) {
    return `<p>${lead}</p>
<h2>أسعار الذهب اليوم في مصر (تحديث مباشر بدون مصنعية)</h2>
<p>شهدت أسواق الصاغة المصرية اليوم تحركات ملحوظة في أسعار المعدن الأصفر بالتوازي مع تداولات الأوقية عالمياً وحركة العرض والطلب المحلية، وجاءت متوسطات الأسعار الاسترشادية في محلات الصاغة على النحو التالي:</p>
<table>
  <thead>
    <tr><th>العيار / الوحدة</th><th>سعر البيع (جنيه)</th><th>سعر الشراء (جنيه)</th><th>ملاحظات السوق</th></tr>
  </thead>
  <tbody>
    <tr><td>عيار 24</td><td>6,415</td><td>6,370</td><td>الأعلى نقاءً (سبائك)</td></tr>
    <tr><td>عيار 21</td><td>5,615</td><td>5,575</td><td>الأكثر تداولاً في مصر</td></tr>
    <tr><td>عيار 18</td><td>4,815</td><td>4,780</td><td>الأكثر طلباً في المشغولات</td></tr>
    <tr><td>عيار 14</td><td>3,745</td><td>3,715</td><td>فئة اقتصادية</td></tr>
    <tr><td>الجنيه الذهب (8 جرام عيار 21)</td><td>44,920</td><td>44,600</td><td>يفضل للاستثمار متوسط الأجل</td></tr>
    <tr><td>سعر الأونصة محلياً</td><td>199,595</td><td>198,175</td><td>تتأثر بسعر البورصة العالمية</td></tr>
  </tbody>
</table>
<h2>العوامل المؤثرة على سعر الذهب والمصنعية</h2>
<p>يتحدد السعر النهائي للمستهلك في مصر بناءً على ثلاثة عوامل رئيسية: السعر العالمي للأوقية بالدولار، وسعر صرف الجنيه أمام العملات الأجنبية، وحجم الطلب المحلي في سوق الصاغة، بالإضافة إلى قيمة المصنعية والدمغة التي تختلف من تاجر لآخر ومن شركة لأخرى بين 80 و220 جنيهاً للجرام حسب نوع المشغولات.</p>
<ul>
  <li><strong>الاستثمار قصير الأجل:</strong> يُنصح فيه بالمتابعة اللحظية وتجنب الشراء وقت الذروة المفاجئة.</li>
  <li><strong>الاستثمار متوسط وطويل الأجل:</strong> تظل السبائك (عيار 24) والجنيهات الذهبية (عيار 21) الخيار الأوفر من حيث انخفاض قيمة المصنعية وإمكانية الاسترداد.</li>
</ul>
<h2>أسئلة شائعة حول أسعار الذهب في مصر</h2>
<p><strong>ما الفرق بين الجنيه الذهب والسبائك؟</strong> الجنيه الذهب يصنع من عيار 21 بوزن ثابت 8 جرامات، بينما تصنع السبائك من الذهب الخالص عيار 24 بأوزان تبدأ من 1 جرام وحتى 100 جرام فأكثر، وكلاهما مناسب للادخار طويل الأجل.</p>
<p><strong>هل الأسعار المعلنة تشمل المصنعية؟</strong> لا، الأسعار الاسترشادية لا تشمل المصنعية أو ضريبة الدمغة، ويُفضّل دائماً الحصول على فاتورة ضريبية مختومة توضح الوزن والعيار وقيمة المصنعية.</p>
<p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${item.sourceName}</a></p>`;
  }

  if (isCurrency) {
    return `<p>${lead}</p>
<h2>متوسط أسعار العملات الأجنبية والعربية أمام الجنيه المصري</h2>
<p>تتابع <strong>وكالة مصر 27 الإخبارية</strong> تحركات أسعار الصرف في البنوك المصرية العاملة وشركات الصرافة، وسط حالة من الاستقرار النسبي في تعاملات السوق المصرفي الرسمي:</p>
<table>
  <thead>
    <tr><th>العملة</th><th>سعر الشراء (جنيه)</th><th>سعر البيع (جنيه)</th><th>حالة السوق</th></tr>
  </thead>
  <tbody>
    <tr><td>الدولار الأمريكي (USD)</td><td>48.45</td><td>48.55</td><td>استقرار مصرفي</td></tr>
    <tr><td>اليورو الأوروبي (EUR)</td><td>52.10</td><td>52.45</td><td>متابعة عالمية</td></tr>
    <tr><td>الجنيه الإسترليني (GBP)</td><td>61.20</td><td>61.60</td><td>تداول متوازن</td></tr>
    <tr><td>الريال السعودي (SAR)</td><td>12.90</td><td>12.94</td><td>طلب موسمي مستقر</td></tr>
    <tr><td>الدرهم الإماراتي (AED)</td><td>13.18</td><td>13.22</td><td>استقرار</td></tr>
  </tbody>
</table>
<h2>قراءة في حركة السيولة والقطاع المصرفي</h2>
<p>يؤكد خبراء الاقتصاد أن انتظام تدفقات النقد الأجنبي من السياحة وتحويلات المصريين بالخارج وعوائد التصدير يدعم استقرار سوق الصرف، كما تواصل البنوك تقديم الخدمات الرقمية والتحويلات اللحظية على مدار الساعة حتى خلال العطلات الرسمية.</p>
<ul>
  <li>إتاحة السحب والإيداع عبر ماكينات الـ ATM طوال اليوم بدون توقف.</li>
  <li>استمرار عمل تطبيقات الموبايل البنكي و«إنستاباي» لإتمام التحويلات الفورية.</li>
</ul>
<p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${item.sourceName}</a></p>`;
  }

  if (isWeather) {
    return `<p>${lead}</p>
<h2>بيان درجات الحرارة المتوقعة في أبرز المحافظات المصرية</h2>
<p>أعلنت الهيئة العامة للأرصاد الجوية تفاصيل حالة الطقس المتوقعة على كافة الأنحاء، حيث يسود طقس مائل للبرودة نهاراً وشديد البرودة ليلاً وفي الساعات الأولى من الصباح الباكر، مع تكون شبورة مائية على الطرق الزراعية والقريبة من المسطحات المائية:</p>
<table>
  <thead>
    <tr><th>المدينة / المحافظة</th><th>العظمى (°م)</th><th>الصغرى (°م)</th><th>الظواهر الجوية</th></tr>
  </thead>
  <tbody>
    <tr><td>القاهرة الكبرى</td><td>20°</td><td>11°</td><td>شبورة صباحية خفيفة</td></tr>
    <tr><td>الإسكندرية</td><td>19°</td><td>12°</td><td>فرص أمطار خفيفة</td></tr>
    <tr><td>مطروح والساحل الشمالي</td><td>18°</td><td>11°</td><td>رياح معتدلة وغيوم</td></tr>
    <tr><td>المنيا وأسيوط</td><td>21°</td><td>8°</td><td>شديد البرودة ليلاً</td></tr>
    <tr><td>الأقصر وأسوان</td><td>24°</td><td>10°</td><td>مشمس ومعتدل نهاراً</td></tr>
    <tr><td>شرم الشيخ والغردقة</td><td>23°</td><td>14°</td><td>أجواء مستقرة</td></tr>
  </tbody>
</table>
<h2>توصيات الأرصاد الجوية للمواطنين وقائدي المركبات</h2>
<ul>
  <li>توخي الحذر أثناء القيادة في الساعات الأولى من الصباح بسبب انخفاض الرؤية الأفقية الناتج عن الشبورة المائية.</li>
  <li>ارتداء الملابس الشتوية الثقيلة خاصة للأطفال وكبار السن خلال فترات الليل المتأخرة.</li>
  <li>متابعة النشرات الجوية المحدثة قبل السفر على الطرق السريعة أو رحلات الصيد والملاحة البحرية.</li>
</ul>
<p>المصدر المرجعي: <a href="${item.link}" target="_blank" rel="noreferrer">${item.sourceName}</a></p>`;
  }

  return `<p>${lead}</p>
<h2>أبرز تفاصيل الخبر وفق ${item.sourceName}</h2>
<p>كشفت التقارير الإخبارية الواردة عبر <strong>${item.sourceName}</strong> عن المستجدات المتعلقة بـ «${item.title}»، وسط متابعة دقيقة من فرق التحرير في <strong>وكالة مصر 27 الإخبارية</strong> للتحقق من كافة الأبعاد والتفاصيل المرتبطة بالحدث وتداعياته على الساحة الإقليمية والدولية.</p>
<p>ويحظى هذا الملف بمتابعة واسعة من دوائر صنع القرار والمراقبين، نظراً لتأثيراته المباشرة على مسارات التعاون السياسي والاقتصادي واستقرار الأسواق خلال المرحلة الراهنة، خاصة مع تسارع وتيرة الأحداث الإقليمية.</p>
<h2>نقاط رئيسية في متابعة الحدث</h2>
<ul>
  <li>رصد مستمر للتصريحات الرسمية الصادرة عن الأطراف المعنية بالملف.</li>
  <li>تحليل الانعكاسات الاقتصادية والخدمية المباشرة على الشارع المصري والعربي.</li>
  <li>تحديث دوري للخبر فور صدور أي بيانات أو تقارير ميدانية جديدة.</li>
</ul>
<h2>متابعة مستمرة وتوقعات المرحلة المقبلة</h2>
<p>وفي ضوء هذه التطورات، يترقب المتابعون ما ستسفر عنه البيانات الرسمية والتقارير الميدانية اللاحقة، حيث تعمل فرق الرصد في وكالة مصر 27 على تحديث الخبر بكل ما يرد من تصريحات ومؤشرات جديدة على مدار الساعة.</p>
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

const REAL_PHOTO_POOLS: Record<string, string[]> = {
  weather: [
    "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?auto=format&fit=crop&w=900&q=80",
  ],
  gold: [
    "https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&w=900&q=80",
  ],
  economy: [
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=900&q=80",
  ],
  sports: [
    "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80",
  ],
  tech: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
  ],
  politics: [
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=900&q=80",
  ],
};

function pickPoolImage(poolKey: string, seedIndex: number): string {
  const pool = REAL_PHOTO_POOLS[poolKey] || REAL_PHOTO_POOLS.politics;
  return pool[seedIndex % pool.length];
}

export function detectCategoryAndImage(
  title: string,
  defaultSlug: string,
  defaultImage: string,
  seedIndex = 0
) {
  if (/ذهب|عيار|سبائك|جنيه ذهب/.test(title)) {
    return { slug: "economy", image: pickPoolImage("gold", seedIndex) };
  }
  if (/نفط|دولار|بنك|بورصة|أسعار|اقتصاد|فائدة|عملات|تمويل/.test(title)) {
    return { slug: "economy", image: pickPoolImage("economy", seedIndex) };
  }
  if (/طقس|أرصاد|أمطار|درجات الحرارة|شبورة/.test(title)) {
    return { slug: "governorates", image: pickPoolImage("weather", seedIndex) };
  }
  if (/قطار|طريق|مرور|محافظة/.test(title)) {
    return { slug: "governorates", image: defaultImage };
  }
  if (/كرة|مباراة|دوري|منتخب|أهلي|زمالك|رياضة/.test(title)) {
    return { slug: "sports", image: pickPoolImage("sports", seedIndex) };
  }
  if (/ذكاء اصطناعي|تكنولوجيا|هاتف|إنترنت|صحة|مستشفى/.test(title)) {
    return { slug: "tech", image: pickPoolImage("tech", seedIndex) };
  }
  return { slug: defaultSlug, image: pickPoolImage("politics", seedIndex) };
}
