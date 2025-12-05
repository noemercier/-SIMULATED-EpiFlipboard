"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import MagazineCard from "../../components/MagazineCard";

interface Magazine {
  id: string;
  title: string;
  description?: string;
  user?: {
    name?: string | null;
    email?: string;
  };
  posts: Array<{
    id: string;
    media?: Array<{
      url: string;
      type: string;
    }>;
  }>;
  _count?: {
    followers: number;
  };
  isFollowing?: boolean;
  viewCount?: number;
}

export default function FollowedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin");
      return;
    }

    if (status === "authenticated") {
      fetchFollowedMagazines();
    }
  }, [status, router]);

  const fetchFollowedMagazines = async () => {
    try {
      const response = await fetch("/api/user/followed", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setMagazines(data);
      } else if (response.status === 401) {
        router.push("/signin");
      }
    } catch (err) {
      console.error("Error fetching followed magazines:", err);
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
            📰 Magazines suivis
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            {magazines.length} magazine{magazines.length !== 1 ? "s" : ""} suivi{magazines.length !== 1 ? "s" : ""}
          </p>
        </div>

        {magazines.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Vous ne suivez aucun magazine pour le moment.
            </p>
            <a
              href="/magazines"
              className="mt-4 inline-block rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
            >
              Découvrir des magazines
            </a>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {magazines.map((magazine) => (
              <MagazineCard key={magazine.id} magazine={magazine} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
