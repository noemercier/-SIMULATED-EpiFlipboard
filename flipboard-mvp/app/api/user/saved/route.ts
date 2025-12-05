import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const userId = (session.user as any).id;

    // Get all posts saved by the user
    const savedPosts = await (prisma as any).save.findMany({
      where: {
        userId,
      },
      include: {
        post: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            media: true,
            magazine: {
              select: {
                id: true,
                title: true,
              },
            },
            _count: {
              select: {
                comments: true,
                likes: true,
                saves: true,
              },
            },
          },
        },
      },
    });

    const posts = savedPosts.map((save: any) => ({
      id: save.post.id,
      title: save.post.title,
      body: save.post.body,
      author: save.post.author,
      media: save.post.media,
      _count: save.post._count,
      saved: true,
      liked: false,
      magazineId: save.post.magazineId,
      magazine: save.post.magazine,
    }));

    return new Response(JSON.stringify(posts), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error fetching saved posts:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
    });
  }
}
