import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createArabicSlug } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const categorySlug = searchParams.get("category");
  const q = searchParams.get("q");
  const mine = searchParams.get("mine");

  const currentUser = await getCurrentUser();

  const where: Record<string, unknown> = {};
  if (status && currentUser) {
    where.status = status;
  } else if (!currentUser) {
    where.status = "PUBLISHED";
  }

  if (mine === "1" && currentUser) {
    where.authorId = currentUser.id;
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { excerpt: { contains: q } },
      { tags: { contains: q } },
    ];
  }

  const articles = await prisma.article.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, name: true, title: true, avatar: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ articles });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title,
      subtitle,
      excerpt,
      content,
      coverImage,
      imageCaption,
      categoryId,
      status,
      isBreaking,
      isFeatured,
      isOpinion,
      tags,
    } = body;

    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { error: "العنوان والمحتوى والقسم حقول مطلوبة" },
        { status: 400 }
      );
    }

    const canPublish =
      user.role === "ADMIN" ||
      user.role === "EDITOR" ||
      user.canPublishDirectly;

    let finalStatus = status || (canPublish ? "PUBLISHED" : "PENDING");
    if (finalStatus === "PUBLISHED" && !canPublish) {
      finalStatus = "PENDING";
    }

    const isEditorialPrivilege = user.role === "ADMIN" || user.role === "EDITOR";

    const article = await prisma.article.create({
      data: {
        title: String(title).trim(),
        subtitle: subtitle ? String(subtitle).trim() : null,
        slug: createArabicSlug(String(title)),
        excerpt: excerpt ? String(excerpt).trim() : null,
        content: String(content),
        coverImage: coverImage || "/images/seed/arab-economic-summit-2027-energy.svg",
        imageCaption: imageCaption ? String(imageCaption).trim() : null,
        status: finalStatus,
        isBreaking: isEditorialPrivilege ? Boolean(isBreaking) : false,
        isFeatured: isEditorialPrivilege ? Boolean(isFeatured) : false,
        isOpinion: Boolean(isOpinion),
        tags: tags ? String(tags).trim() : "",
        categoryId: String(categoryId),
        authorId: user.id,
        publishedAt: finalStatus === "PUBLISHED" ? new Date() : null,
      },
      include: {
        category: true,
        author: { select: { id: true, name: true, title: true } },
      },
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "تعذر حفظ الخبر، يرجى المحاولة مجدداً" },
      { status: 500 }
    );
  }
}
