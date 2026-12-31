import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "صلاحية المدير مطلوبة" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      avatar: true,
      bio: true,
      isActive: true,
      canPublishDirectly: true,
      createdAt: true,
      _count: { select: { articles: true, media: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "صلاحية المدير مطلوبة" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, email, password, role, title, bio, canPublishDirectly, avatar } =
      body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "الاسم والبريد الإلكتروني وكلمة المرور مطلوبة" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجل بالفعل" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(String(password));
    const created = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash,
        role: ["ADMIN", "EDITOR", "WRITER"].includes(role) ? role : "WRITER",
        title: title ? String(title).trim() : "محرر صحفي",
        bio: bio ? String(bio).trim() : null,
        avatar: avatar || "/images/seed/ahmed.svg",
        canPublishDirectly: Boolean(canPublishDirectly),
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        title: true,
        avatar: true,
        isActive: true,
        canPublishDirectly: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "تعذر إنشاء حساب الكاتب" },
      { status: 500 }
    );
  }
}
