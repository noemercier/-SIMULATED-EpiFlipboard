import { NextRequest } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../../lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    let user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      user = await prisma.user.create({
        data: { email: session.user.email, name: session.user.name },
      });
    }

    // Check if magazine exists
    const magazine = await (prisma as any).magazine.findUnique({ where: { id } });
    if (!magazine) {
      return new Response(JSON.stringify({ error: "Magazine not found" }), { status: 404 });
    }

    // Create follow relationship
    const follow = await (prisma as any).follow.create({
      data: {
        magazineId: id,
        userId: user.id,
      },
    });

    return new Response(JSON.stringify({ success: true, follow }), { status: 201 });
  } catch (err: any) {
    console.error("[POST /api/magazines/[id]/follow] Error:", err);
    // Check if it's a unique constraint violation (already following)
    if (err.code === "P2002") {
      return new Response(JSON.stringify({ error: "Already following this magazine" }), { status: 400 });
    }
    return new Response(JSON.stringify({ error: String(err.message) }), { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    let user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    // Delete follow relationship
    await (prisma as any).follow.deleteMany({
      where: {
        magazineId: id,
        userId: user.id,
      },
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err: any) {
    console.error("[DELETE /api/magazines/[id]/follow] Error:", err);
    return new Response(JSON.stringify({ error: String(err.message) }), { status: 500 });
  }
}
