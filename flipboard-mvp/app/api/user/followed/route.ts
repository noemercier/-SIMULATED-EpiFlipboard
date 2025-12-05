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

    // Get all magazines that the user follows
    const followedMagazines = await (prisma as any).follow.findMany({
      where: {
        userId,
      },
      include: {
        magazine: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            posts: {
              include: {
                media: true,
              },
              take: 3,
            },
            _count: {
              select: {
                followers: true,
              },
            },
          },
        },
      },
    });

    const magazines = followedMagazines.map((follow: any) => ({
      id: follow.magazine.id,
      title: follow.magazine.title,
      description: follow.magazine.description,
      user: follow.magazine.user,
      posts: follow.magazine.posts,
      _count: follow.magazine._count,
      viewCount: follow.magazine.viewCount,
      isFollowing: true,
    }));

    return new Response(JSON.stringify(magazines), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error fetching followed magazines:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
    });
  }
}
