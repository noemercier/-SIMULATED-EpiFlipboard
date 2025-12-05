import { NextRequest } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../../lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    let user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) user = await prisma.user.create({ data: { email: session.user.email, name: session.user.name } });

    // Toggle save
    const existing = await (prisma as any).save.findUnique({ where: { postId_userId: { postId: id, userId: user.id } } });
    if (existing) {
      await (prisma as any).save.delete({ where: { id: existing.id } });
      return new Response(JSON.stringify({ saved: false }), { status: 200 });
    } else {
      await (prisma as any).save.create({ data: { postId: id, userId: user.id } });
      return new Response(JSON.stringify({ saved: true }), { status: 201 });
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });

    const existing = await (prisma as any).save.findUnique({ where: { postId_userId: { postId: id, userId: user.id } } });
    if (existing) {
      await (prisma as any).save.delete({ where: { id: existing.id } });
    }

    return new Response(JSON.stringify({ saved: false }), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}
