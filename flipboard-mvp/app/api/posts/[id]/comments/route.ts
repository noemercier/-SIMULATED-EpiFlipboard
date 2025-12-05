import { NextRequest } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../../lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const comments = await (prisma as any).comment.findMany({
      where: { postId: id },
      include: { author: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(comments), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    let user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) user = await prisma.user.create({ data: { email: session.user.email, name: session.user.name } });

    const body = await req.json();
    const { content } = body;
    if (!content) return new Response(JSON.stringify({ error: 'Content required' }), { status: 400 });

    const comment = await (prisma as any).comment.create({
      data: { postId: id, authorId: user.id, content },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return new Response(JSON.stringify(comment), { status: 201 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}
