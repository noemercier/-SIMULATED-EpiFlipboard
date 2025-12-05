import { NextRequest } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Increment view count
    const magazine = await (prisma as any).magazine.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
      select: { viewCount: true },
    });

    return new Response(JSON.stringify({ success: true, viewCount: magazine.viewCount }), {
      status: 200,
    });
  } catch (err: any) {
    console.error("[POST /api/magazines/[id]/view] Error:", err);
    return new Response(JSON.stringify({ error: String(err.message) }), { status: 500 });
  }
}
