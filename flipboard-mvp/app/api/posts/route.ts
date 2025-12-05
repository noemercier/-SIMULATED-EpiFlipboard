import { NextRequest } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const page = Number(url.searchParams.get('page') || '1');
    const limit = Math.min(Number(url.searchParams.get('limit') || '10'), 50);
    const skip = (page - 1) * limit;
    const magazineId = url.searchParams.get('magazineId');
    const postId = url.searchParams.get('postId');

    const whereClause: any = { isPublic: true };
    if (magazineId) whereClause.magazineId = magazineId;
    if (postId) whereClause.id = postId;

    const [posts, total] = await Promise.all([
      (prisma as any).post.findMany({
        where: whereClause,
        include: { media: true, author: { select: { id: true, name: true, email: true } }, _count: { select: { comments: true, likes: true, saves: true } } },
        orderBy: { createdAt: 'desc' },
        skip: postId ? 0 : skip,
        take: postId ? 1 : limit,
      }),
      (prisma as any).post.count({ where: whereClause }),
    ]);

    // If user session exists, fetch likes/saves by user for these posts
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({ where: { email: session.user.email } });
      if (user) {
        const postIds = posts.map((p: any) => p.id);
        const [likes, saves] = await Promise.all([
          (prisma as any).like.findMany({ where: { postId: { in: postIds }, userId: user.id } }),
          (prisma as any).save.findMany({ where: { postId: { in: postIds }, userId: user.id } }),
        ]);
        const likedSet = new Set(likes.map((l: any) => l.postId));
        const savedSet = new Set(saves.map((s: any) => s.postId));
        const enriched = posts.map((p: any) => ({ ...p, liked: likedSet.has(p.id), saved: savedSet.has(p.id) }));
        return new Response(JSON.stringify({ posts: enriched, total }), { status: 200 });
      }
    }

    return new Response(JSON.stringify({ posts, total }), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log('[POST /api/posts] Starting...');
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    const email = session.user.email as string;
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) user = await prisma.user.create({ data: { email, name: session.user.name } });

    const body = await req.json();
    const { title, body: content, magazineId, isPublic = true, media = [] } = body;
    console.log('[POST /api/posts] Body:', { title, content, magazineId, isPublic, media });
    if (!title || !magazineId) return new Response(JSON.stringify({ error: 'Invalid input' }), { status: 400 });

    // Check that user owns the magazine
    const magazine = await (prisma as any).magazine.findUnique({ where: { id: magazineId } });
    if (!magazine) {
      return new Response(JSON.stringify({ error: 'Magazine not found' }), { status: 404 });
    }
    if (magazine.userId !== user.id) {
      return new Response(JSON.stringify({ error: 'Only the magazine creator can add posts' }), { status: 403 });
    }

    const post = await (prisma as any).post.create({
      data: {
        title,
        body: content,
        authorId: user.id,
        magazineId,
        isPublic,
        media: { create: media.map((m: any, i: number) => ({ 
          type: m.type, 
          url: m.url, 
          metadata: typeof m.metadata === 'string' ? m.metadata : JSON.stringify(m.metadata || {}), 
          order: m.order ?? i 
        })) },
      },
      include: { media: true },
    });

    return new Response(JSON.stringify(post), { status: 201 });
  } catch (err: any) {
    console.error('[POST /api/posts] Error:', err.message, err);
    return new Response(JSON.stringify({ error: String(err.message || err) }), { status: 500 });
  }
}
