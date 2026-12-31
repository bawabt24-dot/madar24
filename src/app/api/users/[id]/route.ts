import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const isAdmin = currentUser.role === "ADMIN";
  const isSelf = currentUser.id === id;

  if (!isAdmin && !isSelf) {
    return NextResponse.json({ error: "صلاحية المدير مطلوبة" }, { status: 403 });
  }

  const body = await req.json();
  const data: Record<string, unknown> = {};

  if (isAdmin) {
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.role !== undefined && ["ADMIN", "EDITOR", "WRITER"].includes(body.role)) {
      data.role = body.role;
    }
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.canPublishDirectly !== undefined) {
      data.canPublishDirectly = Boolean(body.canPublishDirectly);
    }
  }

  if (body.password && String(body.password).length >= 6) {
    data.passwordHash = await hashPassword(String(body.password));
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      isActive: true,
      canPublishDirectly: true,
    },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "صلاحية المدير مطلوبة" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === currentUser.id) {
    return NextResponse.json(
      { error: "لا يمكنك حذف حسابك الشخصي" },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}
