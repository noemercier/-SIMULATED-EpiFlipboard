
import { NextRequest } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../lib/auth";

export async function GET() {
	try {
		const articles = await prisma.article.findMany({ orderBy: { createdAt: "desc" } });
		return new Response(JSON.stringify(articles), { status: 200 });
	} catch (err: any) {
		return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
		const session = await getServerSession(authOptions);
		if (!session?.user?.email) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

		const email = session.user.email as string;
		const name = session.user.name as string | undefined;

		// Ensure user exists
		let user = await prisma.user.findUnique({ where: { email } });
		if (!user) {
			user = await prisma.user.create({ data: { email, name } });
		}

		const data = await req.json();
		const { title, url, thumbnail, magazineId } = data;

		// Check magazine exists and belongs to the user
		const mag = await prisma.magazine.findUnique({ where: { id: magazineId } });
		if (!mag) return new Response(JSON.stringify({ error: "Magazine not found" }), { status: 404 });
		if (mag.userId !== user.id) return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });

		const article = await prisma.article.create({ data: { title, url: url || null, thumbnail: thumbnail || null, magazineId } });
		return new Response(JSON.stringify(article), { status: 201 });
	} catch (err: any) {
		return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
	}
}
