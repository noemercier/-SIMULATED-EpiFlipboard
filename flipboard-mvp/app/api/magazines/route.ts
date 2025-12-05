import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../lib/auth";

export async function GET() {
	try {
		console.log("[GET /api/magazines] Starting...");
		
		// Get session for current user
		const session = await getServerSession(authOptions);
		let currentUserId = null;
		if (session?.user?.email) {
			const user = await prisma.user.findUnique({ where: { email: session.user.email } });
			currentUserId = user?.id;
		}
		
		// Get all magazines with user info
		const magazines = await prisma.magazine.findMany({
			include: {
				user: { select: { id: true, name: true, email: true } },
			},
			orderBy: { createdAt: "desc" },
		});

		console.log("[GET /api/magazines] Found", magazines.length, "magazines");

		// For each magazine, get posts and check if user is following
		const enriched = await Promise.all(
			magazines.map(async (mag) => {
				const posts = await (prisma as any).post.findMany({
					where: { magazineId: mag.id },
					select: {
						id: true,
						title: true,
						media: true,
					},
					take: 5,
				});

				// Count followers
				const followerCount = await (prisma as any).follow.count({
					where: { magazineId: mag.id },
				});

				// Check if current user is following
				let isFollowing = false;
				if (currentUserId) {
					const follow = await (prisma as any).follow.findUnique({
						where: {
							magazineId_userId: {
								magazineId: mag.id,
								userId: currentUserId,
							},
						},
					});
					isFollowing = !!follow;
				}

				return { ...mag, posts, _count: { followers: followerCount }, isFollowing };
			})
		);

		return new Response(JSON.stringify(enriched), { status: 200 });
	} catch (err: any) {
		console.error("[GET /api/magazines] Error:", err.message, err.stack);
		return new Response(JSON.stringify({ error: err.message || String(err) }), { status: 500 });
	}
}

export async function POST(req: NextRequest) {
try {
console.log("[POST /api/magazines] Starting...");
console.log("[POST /api/magazines] Request headers:", Object.fromEntries(req.headers.entries()));
console.log("[POST /api/magazines] Cookie header:", req.headers.get('cookie'));

const session = await getServerSession(authOptions);
console.log("[POST /api/magazines] Session:", JSON.stringify(session, null, 2));

if (!session?.user?.email) {
console.log("[POST /api/magazines] No session or email");
return new Response(JSON.stringify({ error: "Unauthorized - Please sign in" }), { status: 401 });
}

const email = session.user.email;
const name = session.user.name || email.split("@")[0];

console.log("[POST /api/magazines] User email:", email);

// Ensure user exists
let user = await prisma.user.findUnique({ where: { email } });
if (!user) {
console.log("[POST /api/magazines] Creating user:", email);
user = await prisma.user.create({ data: { email, name } });
}

const data = await req.json();
const { title, description } = data;

if (!title) {
return new Response(JSON.stringify({ error: "Title is required" }), { status: 400 });
}

console.log("[POST /api/magazines] Creating magazine for user:", user.id);

const magazine = await prisma.magazine.create({ 
data: { title, userId: user.id },
include: { user: { select: { id: true, name: true, email: true } } }
});

console.log("[POST /api/magazines] Magazine created:", magazine.id);

return new Response(JSON.stringify({ ...magazine, posts: [] }), { status: 201 });
} catch (err: any) {
console.error("[POST /api/magazines] Error:", err);
return new Response(JSON.stringify({ error: String(err.message || err) }), { status: 500 });
}
}
