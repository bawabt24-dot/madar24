import { NextResponse } from "next/server";

export async function GET() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
  const pubId = client.replace(/^ca-/, "");
  const content = pubId
    ? `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`
    : `# Add NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in Vercel Environment Variables\n`;

  return new NextResponse(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
