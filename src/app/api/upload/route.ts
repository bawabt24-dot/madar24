import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteStoredFile,
  getStorageStats,
  saveUploadedFile,
} from "@/lib/storage";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const [media, stats] = await Promise.all([
    prisma.media.findMany({
      include: {
        uploadedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    getStorageStats(),
  ]);

  return NextResponse.json({ media, stats });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "يرجى اختيار ملف للرفع" },
        { status: 400 }
      );
    }

    const stats = await getStorageStats();
    if (stats.usedBytes + file.size > stats.maxBytes) {
      return NextResponse.json(
        { error: "تم بلوغ الحد الأقصى لمساحة التخزين المتاحة" },
        { status: 507 }
      );
    }

    const record = await saveUploadedFile(file, user.id);
    const updatedStats = await getStorageStats();

    return NextResponse.json({ media: record, stats: updatedStats }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "فشل رفع الملف";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "معرف الملف مطلوب" }, { status: 400 });
  }

  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) {
    return NextResponse.json({ error: "الملف غير موجود" }, { status: 404 });
  }

  if (
    user.role !== "ADMIN" &&
    user.role !== "EDITOR" &&
    media.uploadedById !== user.id
  ) {
    return NextResponse.json({ error: "غير مصرح بحذف هذا الملف" }, { status: 403 });
  }

  await deleteStoredFile(id);
  const stats = await getStorageStats();
  return NextResponse.json({ ok: true, stats });
}
