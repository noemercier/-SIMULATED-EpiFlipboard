"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import PostCard from "../../components/PostCard";

interface Post {
  id: string;
  title: string;
  body?: string;
  author: {
    id: string;
    name?: string;
    email: string;
  };
  media: Array<{
    id: string;
    type: string;
    url: string;
  }>;
  _count: {
    comments: number;
    likes: number;
    saves: number;
  };
  liked?: boolean;
  saved?: boolean;
  magazineId: string;
  magazine?: {
    id: string;
    title: string;
  };
}

export default function SavedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin");
      return;
    }

    if (status === "authenticated") {
      fetchSavedPosts();
    }
  }, [status, router]);

  const fetchSavedPosts = async () => {
    try {
      const response = await fetch("/api/user/saved", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      } else if (response.status === 401) {
        router.push("/signin");
      }
    } catch (err) {
      console.error("Error fetching saved posts:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <p className="text-zinc-600 dark:text-zinc-400">Chargement...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black dark:text-white">
            🔖 Articles enregistrés
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            {posts.length} article{posts.length !== 1 ? "s" : ""} enregistré{posts.length !== 1 ? "s" : ""}
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Vous n'avez aucun article enregistré pour le moment.
            </p>
            <a
              href="/magazines"
              className="mt-4 inline-block rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
            >
              Découvrir des articles
            </a>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                id={post.id}
                title={post.title}
                body={post.body}
                author={post.author}
                media={post.media}
                _count={post._count}
                liked={post.liked}
                saved={post.saved}
                onLike={() => fetchSavedPosts()}
                magazineId={post.magazineId}
                magazineName={post.magazine?.title}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
