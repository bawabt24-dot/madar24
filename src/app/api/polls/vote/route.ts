import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { optionId } = await req.json();
    if (!optionId) {
      return NextResponse.json({ error: "الخيار مطلوب" }, { status: 400 });
    }

    const option = await prisma.pollOption.update({
      where: { id: String(optionId) },
      data: { votes: { increment: 1 } },
    });

    const poll = await prisma.poll.findUnique({
      where: { id: option.pollId },
      include: { options: true },
    });

    return NextResponse.json({ poll });
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الصوت" }, { status: 500 });
  }
}
