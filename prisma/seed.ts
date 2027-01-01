import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

function makeSvgCard(title: string, badge: string, bg1: string, bg2: string): string {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").slice(0, 42);
  const safeBadge = badge.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="450" fill="url(#g)"/>
  <rect width="800" height="450" fill="url(#grid)"/>
  <circle cx="680" cy="90" r="140" fill="rgba(201,0,0,0.18)"/>
  <circle cx="120" cy="380" r="180" fill="rgba(255,255,255,0.04)"/>
  <rect x="44" y="40" width="160" height="36" rx="4" fill="#c90000"/>
  <text x="124" y="64" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">${safeBadge}</text>
  <text x="756" y="66" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.75)" text-anchor="end">MADAR24</text>
  <rect x="44" y="320" width="712" height="86" rx="8" fill="rgba(0,0,0,0.45)"/>
  <text x="736" y="372" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="end" direction="rtl">${safeTitle}...</text>
</svg>`;
}

function makeAvatarSvg(initials: string, bg: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180">
  <rect width="160" height="180" fill="${bg}"/>
  <circle cx="80" cy="66" r="34" fill="rgba(255,255,255,0.22)"/>
  <path d="M25 170 C25 125 135 125 135 170 Z" fill="rgba(255,255,255,0.22)"/>
  <text x="80" y="76" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">${initials}</text>
</svg>`;
}

async function main() {
  console.log("Seeding Madar24 database...");

  const seedImgDir = path.join(process.cwd(), "public", "images", "seed");
  await fs.mkdir(seedImgDir, { recursive: true });

  // Avatars
  const avatars = [
    { file: "admin.svg", initials: "ع ش", bg: "#1e293b" },
    { file: "editor.svg", initials: "ح ص", bg: "#334155" },
    { file: "ahmed.svg", initials: "أ ي", bg: "#7f1d1d" },
    { file: "sara.svg", initials: "س م", bg: "#1e3a8a" },
    { file: "khaled.svg", initials: "خ ع", bg: "#064e3b" },
  ];
  for (const av of avatars) {
    await fs.writeFile(path.join(seedImgDir, av.file), makeAvatarSvg(av.initials, av.bg), "utf8");
  }

  const adminPass = await bcrypt.hash("Admin@123", 10);
  const editorPass = await bcrypt.hash("Editor@123", 10);
  const writerPass = await bcrypt.hash("Writer@123", 10);

  const chairman = await prisma.user.upsert({
    where: { email: "chairman@misr27.com" },
    update: { name: "محمد حمزة", title: "رئيس مجلس الإدارة" },
    create: {
      name: "محمد حمزة",
      email: "chairman@misr27.com",
      passwordHash: adminPass,
      role: "ADMIN",
      title: "رئيس مجلس الإدارة",
      avatar: "/images/seed/admin.svg",
      bio: "رئيس مجلس إدارة وكالة مصر 27 الإخبارية.",
      canPublishDirectly: true,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@madar24.com" },
    update: {
      name: "عمرو الشناوي",
      title: "رئيس التحرير",
    },
    create: {
      name: "عمرو الشناوي",
      email: "admin@madar24.com",
      passwordHash: adminPass,
      role: "ADMIN",
      title: "رئيس التحرير",
      avatar: "/images/seed/admin.svg",
      bio: "رئيس تحرير وكالة مصر 27 الإخبارية، خبرة 18 عاماً في الصحافة الرقمية.",
      canPublishDirectly: true,
    },
  });

  const editor = await prisma.user.upsert({
    where: { email: "editor@madar24.com" },
    update: {
      name: "حسام صلاح",
      title: "مستشار التحرير",
    },
    create: {
      name: "حسام صلاح",
      email: "editor@madar24.com",
      passwordHash: editorPass,
      role: "EDITOR",
      title: "مدير التحرير",
      avatar: "/images/seed/editor.svg",
      bio: "رئيسة التحرير التنفيذي في وكالة مصر 27.",
      canPublishDirectly: true,
    },
  });

  const ahmed = await prisma.user.upsert({
    where: { email: "ahmed@madar24.com" },
    update: {},
    create: {
      name: "أحمد يعقوب",
      email: "ahmed@madar24.com",
      passwordHash: writerPass,
      role: "WRITER",
      title: "محرر الشؤون الاقتصادية",
      avatar: "/images/seed/ahmed.svg",
      bio: "متخصص في أخبار البنوك والبورصة والسياسات النقدية.",
      canPublishDirectly: true,
    },
  });

  const sara = await prisma.user.upsert({
    where: { email: "sara@madar24.com" },
    update: {},
    create: {
      name: "سارة منصور",
      email: "sara@madar24.com",
      passwordHash: writerPass,
      role: "WRITER",
      title: "محررة السياسة والشؤون العربية",
      avatar: "/images/seed/sara.svg",
      bio: "مراسلة الشؤون الدبلوماسية والعلاقات الدولية في وكالة مصر 27.",
      canPublishDirectly: true,
    },
  });

  const khaled = await prisma.user.upsert({
    where: { email: "khaled@madar24.com" },
    update: {},
    create: {
      name: "خالد العيسوي",
      email: "khaled@madar24.com",
      passwordHash: writerPass,
      role: "WRITER",
      title: "ناقد رياضي وكاتب رأي",
      avatar: "/images/seed/khaled.svg",
      bio: "محلل رياضي ومقدم ملفات الكرة المصرية والعالمية.",
      canPublishDirectly: false,
    },
  });

  // Overnight editorial team writers
  const overnightWriters = [
    { name: "إسلام عصام", email: "islam@madar24.com", role: "EDITOR", title: "مدير التحرير", avatar: "/images/seed/ahmed.svg" },
    { name: "صبري علاء", email: "sabry@madar24.com", role: "WRITER", title: "محرر شؤون عربية", avatar: "/images/seed/khaled.svg" },
    { name: "ضحى عمرو", email: "doha@madar24.com", role: "WRITER", title: "محررة اقتصاد وأسواق", avatar: "/images/seed/sara.svg" },
    { name: "مؤمن أيوب", email: "moamen@madar24.com", role: "WRITER", title: "محرر أخبار عاجلة", avatar: "/images/seed/editor.svg" },
  ];
  for (const w of overnightWriters) {
    await prisma.user.upsert({
      where: { email: w.email },
      update: { name: w.name, role: w.role, title: w.title, canPublishDirectly: true },
      create: {
        name: w.name,
        email: w.email,
        passwordHash: writerPass,
        role: w.role,
        title: w.title,
        avatar: w.avatar,
        canPublishDirectly: true,
      },
    });
  }

  const categoryDefs = [
    { name: "سياسة", slug: "politics", order: 1, showInNav: true, showOnHome: true },
    { name: "حوادث", slug: "accidents", order: 2, showInNav: true, showOnHome: true },
    { name: "اقتصاد وبورصة", slug: "economy", order: 3, showInNav: true, showOnHome: true },
    { name: "رياضة", slug: "sports", order: 4, showInNav: true, showOnHome: true },
    { name: "كرة عالمية", slug: "world-football", order: 5, showInNav: true, showOnHome: true },
    { name: "عرب وعالم", slug: "world", order: 6, showInNav: true, showOnHome: true },
    { name: "محافظات", slug: "governorates", order: 7, showInNav: true, showOnHome: true },
    { name: "فن وثقافة", slug: "arts", order: 8, showInNav: true, showOnHome: true },
    { name: "علوم وتكنولوجيا", slug: "tech", order: 9, showInNav: true, showOnHome: true },
    { name: "صحة وحياة", slug: "health", order: 10, showInNav: false, showOnHome: true },
    { name: "تحقيقات وملفات", slug: "investigations", order: 11, showInNav: true, showOnHome: true },
    { name: "مقالات الرأي", slug: "opinions", order: 12, showInNav: false, showOnHome: false },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryDefs) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, order: cat.order, showInNav: cat.showInNav, showOnHome: cat.showOnHome },
      create: cat,
    });
    categories[cat.slug] = c.id;
  }

  const paletteMap: Record<string, [string, string]> = {
    politics: ["#1e293b", "#0f172a"],
    accidents: ["#450a0a", "#1c1917"],
    economy: ["#064e3b", "#0f172a"],
    sports: ["#14532d", "#052e16"],
    "world-football": ["#1e3a8a", "#0f172a"],
    world: ["#312e81", "#0f172a"],
    governorates: ["#7c2d12", "#1c1917"],
    arts: ["#701a75", "#1e1b4b"],
    tech: ["#0c4a6e", "#09090b"],
    health: ["#115e59", "#0f172a"],
    investigations: ["#3f3f46", "#18181b"],
    opinions: ["#27272a", "#09090b"],
  };

  const sampleBody = (lead: string) => `
<p>${lead}</p>
<h2>تفاصيل القرارات والتطورات الجديدة</h2>
<p>أكدت المصادر الرسمية في تصريحات خاصة لـ <strong>وكالة مصر 27</strong> أن الخطوات التنفيذية بدأت بالفعل صباح اليوم بالتنسيق الكامل بين الجهات المعنية، وذلك لضمان سرعة الإنجاز وتحقيق أعلى معدلات الكفاءة والشفافية.</p>
<ul>
  <li>تطبيق آليات متابعة رقمية فورية لقياس الأداء على مدار الساعة.</li>
  <li>تخصيص حزم دعم فنية وتسهيلات جديدة للمستفيدين خلال المرحلة المقبلة.</li>
  <li>إعداد تقارير دورية أسبوعية لمتابعة نتائج التنفيذ الميداني.</li>
</ul>
<h2>رؤية الخبراء للمرحلة القادمة</h2>
<p>ويرى محللون أن هذه التحركات تمثل نقطة تحول مهمة في مسار التطوير المؤسسي، مشيرين إلى أن استمرارية المتابعة والتقييم الدقيق ستنعكس إيجابياً على جودة الخدمات واستقرار المؤشرات العامة خلال الربع الأول من عام 2027.</p>
`.trim();

  const articlesData = [
    // Featured 4 (Hero Slider)
    {
      title: "قمة عربية موسعة لبحث تعزيز التكامل الاقتصادي وممرات الطاقة الجديدة في 2027",
      subtitle: "بمشاركة رفيعة المستوى",
      slug: "arab-economic-summit-2027-energy",
      excerpt: "انطلاق أعمال القمة الاقتصادية بمشاركة وفود رفيعة المستوى لمناقشة مشاريع الربط الكهربائي والاستثمارات المشتركة.",
      category: "politics",
      authorId: sara.id,
      isFeatured: true,
      isBreaking: true,
      views: 15420,
    },
    {
      title: "البنك المركزي يعلن تحديثات حدود التحويل اللحظي والخدمات المصرفية الرقمية لعام 2027",
      subtitle: "تسهيلات مصرفية جديدة",
      slug: "central-bank-instant-transfer-limits-2027",
      excerpt: "ضوابط محدثة ترفع كفاءة المدفوعات الرقمية وتدعم التحول نحو الشمول المالي بأقل تكلفة تشغيلية.",
      category: "economy",
      authorId: ahmed.id,
      isFeatured: true,
      isBreaking: true,
      views: 24890,
    },
    {
      title: "الأهلي يختتم استعداداته لمواجهة القمة الأفريقية وسط جاهزية كاملة للقائمة الأساسية",
      subtitle: "دوري أبطال أفريقيا",
      slug: "ahly-african-summit-preparations-2027",
      excerpt: "المدير الفني يضع اللمسات التكتيكية الأخيرة في المران الختامي ويؤكد ثقته في جاهزية جميع اللاعبين.",
      category: "sports",
      authorId: khaled.id,
      isFeatured: true,
      isBreaking: true,
      views: 19300,
    },
    {
      title: "إطلاق منظومة ذكاء اصطناعي وطنية لدعم المستشفيات الجامعية وتشخيص الحالات الحرجة",
      subtitle: "تحول رقمي طبي",
      slug: "national-ai-healthcare-system-2027",
      excerpt: "النظام الجديد يقلص زمن الفحص المبدئي بنسبة 60% ويربط مراكز الأشعة المركزية بالمحافظات.",
      category: "tech",
      authorId: admin.id,
      isFeatured: true,
      isBreaking: false,
      views: 11200,
    },
    // Breaking & Top News
    {
      title: "وزارة النقل: تشغيل خطوط قطارات سريعة إضافية خلال إجازة منتصف العام",
      subtitle: "حركة السفر",
      slug: "transport-extra-express-trains-2027",
      excerpt: "زيادة رحلات القطارات المكيفة وتيسير حجز التذاكر عبر التطبيق الرسمي والمنصات الرقمية.",
      category: "governorates",
      authorId: editor.id,
      isFeatured: false,
      isBreaking: true,
      views: 8740,
    },
    {
      title: "تراجع أسعار الذهب عالمياً مع ترقب الأسواق لبيانات التضخم والفائدة الأمريكية",
      subtitle: "أسواق المال",
      slug: "gold-prices-global-markets-2027",
      excerpt: "المعدن الأصفر يتحرك في نطاق عرضي وسط حذر المستثمرين وترقب تقارير الاحتياطي الفيدرالي.",
      category: "economy",
      authorId: ahmed.id,
      isFeatured: false,
      isBreaking: true,
      views: 14350,
    },
    {
      title: "الأرصاد الجوية تحذر من شبورة مائية كثيفة على الطرق الزراعية والسريعة فجراً",
      subtitle: "حالة الطقس",
      slug: "weather-fog-warning-roads-2027",
      excerpt: "توصيات لقائدي المركبات بتوخي الحذر والالتزام بالسرعات المقررة خلال ساعات الصباح الباكر.",
      category: "accidents",
      authorId: sara.id,
      isFeatured: false,
      isBreaking: true,
      views: 9820,
    },
    {
      title: "ليفربول وريال مدريد في صدارة سباق الميركاتو الشتوي لتعزيز خط الوسط",
      subtitle: "كرة أوروبية",
      slug: "liverpool-real-madrid-winter-mercato-2027",
      excerpt: "تقارير أوروبية تكشف عن مفاوضات متقدمة لحسم صفقات كبرى قبل إغلاق نافذة الانتقالات.",
      category: "world-football",
      authorId: khaled.id,
      isFeatured: false,
      isBreaking: true,
      views: 16400,
    },
    // Category Fillers
    {
      title: "مباحثات دبلوماسية رفيعة في القاهرة لتعزيز الاستقرار الإقليمي وتنسيق المواقف",
      slug: "cairo-diplomatic-talks-stability-2027",
      excerpt: "تأكيد مشترك على أهمية الحلول السياسية ودعم مسارات التنمية المستدامة في المنطقة.",
      category: "politics",
      authorId: sara.id,
      views: 6410,
    },
    {
      title: "البرلمان يناقش حزمة تعديلات تشريعية جديدة لتسهيل إجراءات الاستثمار الصناعي",
      slug: "parliament-industrial-investment-law-2027",
      excerpt: "اللجنة الاقتصادية تستعرض مقترحات تقليص زمن إصدار التراخيص للمصانع الجديدة.",
      category: "politics",
      authorId: sara.id,
      views: 5120,
    },
    {
      title: "ضبط شبكة احتيال إلكتروني استهدفت حسابات بنكية عبر رسائل وهمية",
      slug: "cyber-fraud-network-arrest-2027",
      excerpt: "الأجهزة الأمنية تنجح في تتبع المتهمين واسترداد مبالغ مالية قبل تحويلها للخارج.",
      category: "accidents",
      authorId: editor.id,
      views: 12300,
    },
    {
      title: "إعادة فتح الطريق الدائري الإقليمي بعد رفع آثار حادث تصادم دون خسائر بشرية",
      slug: "ring-road-reopened-traffic-2027",
      excerpt: "انتظام الحركة المرورية بالكامل عقب تدخل أوناش المرور وسيارات الإغاثة السريعة.",
      category: "accidents",
      authorId: editor.id,
      views: 7430,
    },
    {
      title: "البورصة المصرية تغلق على ارتفاع جماعي بدعم من مشتريات المؤسسات المحلية",
      slug: "egx-closes-higher-institutions-2027",
      excerpt: "المؤشر الرئيسي يتجاوز مستويات مقاومة جديدة وسط تداولات نشطة في قطاعي البنوك والعقارات.",
      category: "economy",
      authorId: ahmed.id,
      views: 9200,
    },
    {
      title: "اتحاد الكرة يعلن جدول مباريات الدور الثاني ومواعيد معسكر المنتخب الوطني",
      slug: "efa-second-round-schedule-2027",
      excerpt: "تنسيق كامل مع الأندية المشاركة في البطولات القارية لتفادي ضغط المباريات.",
      category: "sports",
      authorId: khaled.id,
      views: 10900,
    },
    {
      title: "محمد صلاح يواصل تحطيم الأرقام القياسية في الدوري الإنجليزي الممتاز",
      slug: "mohamed-salah-premier-league-records-2027",
      excerpt: "أرقام تاريخية جديدة للنجم المصري تضعه على قمة هدافي المسابقة وصانعي الأهداف.",
      category: "world-football",
      authorId: khaled.id,
      views: 21500,
    },
    {
      title: "برشلونة يستعيد توازنه بانتصار عريض في الليجا وتألق لافت للناشئين",
      slug: "barcelona-laliga-victory-youth-2027",
      excerpt: "الفريق الكتالوني يقلص الفارق في صدارة الترتيب بأداء هجومي مقنع.",
      category: "world-football",
      authorId: khaled.id,
      views: 8100,
    },
    {
      title: "الأمم المتحدة تطلق خطة استجابة إنسانية عاجلة لدعم المناطق المتضررة من التغير المناخي",
      slug: "un-climate-humanitarian-plan-2027",
      excerpt: "دعوات دولية لتوفير التمويل اللازم لمشاريع التكيف المناخي والأمن الغذائي.",
      category: "world",
      authorId: sara.id,
      views: 4950,
    },
    {
      title: "افتتاح مشروعات تنموية ومجمعات خدمات حكومية ذكية في 5 محافظات بصعيد مصر",
      slug: "upper-egypt-smart-services-2027",
      excerpt: "توفير أكثر من 40 خدمة حكومية إلكترونية للمواطنين في وقت قياسي.",
      category: "governorates",
      authorId: editor.id,
      views: 5800,
    },
    {
      title: "معرض القاهرة الدولي للكتاب يعلن قائمة الفعاليات الثقافية والدول المشاركة في دورة 2027",
      slug: "cairo-book-fair-2027-program",
      excerpt: "إقبال متوقع على الأجنحة الرقمية وندوات الفكر والأدب بمشاركة أكثر من 70 دولة.",
      category: "arts",
      authorId: admin.id,
      views: 7600,
    },
    {
      title: "دراما رمضان 2027.. خريطة المسلسلات الاجتماعية والتاريخية الأبرز هذا الموسم",
      slug: "ramadan-2027-drama-map",
      excerpt: "تنوع كبير في الموضوعات وعودة الإنتاجات الضخمة بمشاركة نخبة من النجوم.",
      category: "arts",
      authorId: editor.id,
      views: 13800,
    },
    {
      title: "تحديث جديد لأنظمة الهواتف الذكية يعزز حماية الخصوصية والبطارية بالذكاء الاصطناعي",
      slug: "smartphone-os-ai-privacy-update-2027",
      excerpt: "مزايا مدمجة لمنع تتبع البيانات وتحسين استهلاك الطاقة بنسبة تصل إلى 25%.",
      category: "tech",
      authorId: admin.id,
      views: 9400,
    },
    {
      title: "إرشادات طبية مهمة للوقاية من نزلات البرد الموسمية وتعزيز المناعة في الشتاء",
      slug: "winter-immunity-medical-tips-2027",
      excerpt: "أطباء المناعة يوصون بالتغذية المتوازنة وشرب السوائل الدافئة وتجنب التغيرات الحرارية المفاجئة.",
      category: "health",
      authorId: editor.id,
      views: 6850,
    },
    {
      title: "ملف خاص: كيف غيّر التحول الرقمي خريطة التجارة الإلكترونية والمدفوعات في العالم العربي؟",
      slug: "special-report-arab-ecommerce-2027",
      excerpt: "تحقيق شامل يرصد أرقام النمو القياسية والتحديات اللوجستية التي تواجه الشركات الناشئة.",
      category: "investigations",
      authorId: ahmed.id,
      views: 10200,
    },
    {
      title: "تحقيق ميداني: مستقبل الطاقة الشمسية والهيدروجين الأخضر في المنطقة العربية",
      slug: "investigation-green-hydrogen-future-2027",
      excerpt: "جولة في كبرى المحطات الجديدة لرصد حجم الاستثمارات وفرص التصدير لأوروبا.",
      category: "investigations",
      authorId: sara.id,
      views: 8300,
    },
    // Opinions (كتاب وآراء)
    {
      title: "الصحافة الرقمية في 2027.. بين سرعة الخبر ومصداقية المعلومة",
      slug: "opinion-digital-journalism-2027",
      excerpt: "رؤية تحليلية حول تحديات غرف الأخبار الحديثة وأهمية التحقق المهني.",
      category: "opinions",
      authorId: admin.id,
      isOpinion: true,
      views: 7200,
    },
    {
      title: "الاستثمار في الصناعة التكنولوجية هو بوابة التصدير الحقيقية",
      slug: "opinion-tech-industry-exports-2027",
      excerpt: "لماذا نحتاج إلى ربط الجامعات التكنولوجية بمصانع الإنتاج المحلي الآن؟",
      category: "opinions",
      authorId: ahmed.id,
      isOpinion: true,
      views: 5900,
    },
    {
      title: "معركة الوعي وبناء الثقة في المشهد الإعلامي العربي",
      slug: "opinion-media-trust-arab-world-2027",
      excerpt: "قراءة في آليات مواجهة الشائعات وتقديم محتوى تحليلي عميق للقارئ.",
      category: "opinions",
      authorId: sara.id,
      isOpinion: true,
      views: 6400,
    },
    {
      title: "احتراف اللاعبين الصغار.. الطريق الوحيد لصناعة جيل كروي عالمي",
      slug: "opinion-youth-football-pro-2027",
      excerpt: "مقارنة بين تجارب الأكاديميات الأوروبية وواقع قطاع الناشئين المحلي.",
      category: "opinions",
      authorId: khaled.id,
      isOpinion: true,
      views: 8150,
    },
  ];

  const photoMap: Record<string, string> = {
    politics: "/images/news/politics-summit.jpg",
    world: "/images/news/politics-summit.jpg",
    economy: "/images/news/economy-bank.jpg",
    sports: "/images/news/sports-stadium.jpg",
    "world-football": "/images/news/sports-stadium.jpg",
    tech: "/images/news/tech-medical.jpg",
    health: "/images/news/tech-medical.jpg",
    governorates: "/images/news/transport-train.jpg",
    accidents: "/images/news/transport-train.jpg",
    investigations: "/images/news/economy-bank.jpg",
    arts: "/images/news/politics-summit.jpg",
    opinions: "/images/news/politics-summit.jpg",
  };

  for (let i = 0; i < articlesData.length; i++) {
    const item = articlesData[i];
    const [bg1, bg2] = paletteMap[item.category] || ["#1e293b", "#09090b"];
    const imgFile = `${item.slug}.svg`;
    await fs.writeFile(
      path.join(seedImgDir, imgFile),
      makeSvgCard(item.title, item.subtitle || "مدار 24", bg1, bg2),
      "utf8"
    );

    const coverImage =
      item.slug === "gold-prices-global-markets-2027"
        ? "/images/news/gold-market.jpg"
        : photoMap[item.category] || `/images/seed/${imgFile}`;

    const publishedAt = new Date(Date.now() - i * 45 * 60 * 1000);

    await prisma.article.upsert({
      where: { slug: item.slug },
      update: { coverImage },
      create: {
        title: item.title,
        subtitle: item.subtitle || null,
        slug: item.slug,
        excerpt: item.excerpt,
        content: sampleBody(item.excerpt),
        coverImage,
        imageCaption: "صورة أرشيفية - وكالة مصر 27",
        status: "PUBLISHED",
        isBreaking: Boolean(item.isBreaking),
        isFeatured: Boolean(item.isFeatured),
        isOpinion: Boolean(item.isOpinion),
        views: item.views || 1200 + i * 150,
        tags: `وكالة مصر 27,أخبار 2027,${item.category}`,
        categoryId: categories[item.category],
        authorId: item.authorId,
        publishedAt,
      },
    });
  }

  // Poll
  const existingPoll = await prisma.poll.findFirst();
  if (!existingPoll) {
    await prisma.poll.create({
      data: {
        question: "هل تتوقع انخفاض معدلات التضخم وتحسن المؤشرات الاقتصادية خلال النصف الأول من 2027؟",
        isActive: true,
        options: {
          create: [
            { label: "نعم، أعتقد ذلك", votes: 64 },
            { label: "لا، لن يتغير كثيراً", votes: 28 },
            { label: "غير متأكد", votes: 19 },
          ],
        },
      },
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
