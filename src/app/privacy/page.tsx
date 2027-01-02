import React from "react";
import { prisma } from "@/lib/prisma";
import Header from "@/components/news/Header";
import Footer from "@/components/news/Footer";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const [categories, breakingNews] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isBreaking: true },
      select: { id: true, title: true, slug: true },
      orderBy: [{ publishedAt: "desc" }],
      take: 8,
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories.filter((c) => c.showInNav)}
        breakingNews={breakingNews}
      />

      <main className="mx-auto w-full max-w-[1000px] flex-1 px-4 py-8">
        <div className="rounded-lg bg-white p-6 shadow-sm sm:p-8">
          <h1 className="mb-4 border-b-2 border-[#c90000] pb-3 text-2xl font-black text-gray-900">
            سياسة الخصوصية — وكالة مصر 27 الإخبارية
          </h1>

          <div className="space-y-4 text-sm leading-7 text-gray-700">
            <p>
              تلتزم <strong>وكالة مصر 27 الإخبارية</strong> بحماية خصوصية زوار
              الموقع ومستخدمي التطبيق الرسمي على أنظمة Android وiOS.
            </p>
            <h2 className="text-base font-extrabold text-[#c90000]">
              1. البيانات التي يتم جمعها
            </h2>
            <p>
              لا يتطلب تصفح الأخبار والمقالات إنشاء حساب أو تقديم بيانات شخصية.
              قد نستخدم ملفات تعريف الارتباط (Cookies) وبيانات التحليلات القياسية
              لتحسين سرعة التصفح وجودة المحتوى الإخباري.
            </p>
            <h2 className="text-base font-extrabold text-[#c90000]">
              2. الإعلانات والخدمات الخارجية
            </h2>
            <p>
              قد يعرض الموقع إعلانات من خلال شركاء إعلانيين مثل Google AdSense
              وGoogle Ads، الذين قد يستخدمون معرفات قياسية لعرض إعلانات ملائمة
              لاهتمامات القارئ وفقاً لسياسات الخصوصية المعتمدة لديهم.
            </p>
            <h2 className="text-base font-extrabold text-[#c90000]">
              3. التواصل والاستفسارات
            </h2>
            <p>
              لأي استفسارات متعلقة بسياسة الخصوصية أو الإعلانات، يمكنكم التواصل
              مع إدارة وكالة مصر 27 عبر الأرقام الرسمية:{" "}
              <span dir="ltr" className="font-bold text-gray-900">
                01068280897 / 01021915555
              </span>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer categories={categories} />
    </div>
  );
}
