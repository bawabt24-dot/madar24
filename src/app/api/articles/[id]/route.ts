import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      category: true,
      author: { select: { id: true, name: true, title: true, avatar: true } },
    },
  });
  if (!article) {
    return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
  }
  return NextResponse.json({ article });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
  }

  const isEditorial = user.role === "ADMIN" || user.role === "EDITOR";
  if (!isEditorial && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية تعديل هذا الخبر" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const canPublish = isEditorial || user.canPublishDirectly;

  let nextStatus = body.status ?? existing.status;
  if (nextStatus === "PUBLISHED" && !canPublish) {
    nextStatus = "PENDING";
  }

  const updated = await prisma.article.update({
    where: { id },
    data: {
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      subtitle:
        body.subtitle !== undefined
          ? body.subtitle
            ? String(body.subtitle).trim()
            : null
          : existing.subtitle,
      excerpt:
        body.excerpt !== undefined
          ? body.excerpt
            ? String(body.excerpt).trim()
            : null
          : existing.excerpt,
      content: body.content !== undefined ? String(body.content) : existing.content,
      coverImage:
        body.coverImage !== undefined ? String(body.coverImage) : existing.coverImage,
      imageCaption:
        body.imageCaption !== undefined
          ? body.imageCaption
            ? String(body.imageCaption).trim()
            : null
          : existing.imageCaption,
      categoryId:
        body.categoryId !== undefined ? String(body.categoryId) : existing.categoryId,
      tags: body.tags !== undefined ? String(body.tags).trim() : existing.tags,
      isOpinion:
        body.isOpinion !== undefined ? Boolean(body.isOpinion) : existing.isOpinion,
      isBreaking: isEditorial
        ? body.isBreaking !== undefined
          ? Boolean(body.isBreaking)
          : existing.isBreaking
        : existing.isBreaking,
      isFeatured: isEditorial
        ? body.isFeatured !== undefined
          ? Boolean(body.isFeatured)
          : existing.isFeatured
        : existing.isFeatured,
      status: nextStatus,
      publishedAt:
        nextStatus === "PUBLISHED" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
    include: {
      category: true,
      author: { select: { id: true, name: true, title: true } },
    },
  });

  return NextResponse.json({ article: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
  }

  const isEditorial = user.role === "ADMIN" || user.role === "EDITOR";
  if (!isEditorial && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية حذف هذا الخبر" },
      { status: 403 }
    );
  }

  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
