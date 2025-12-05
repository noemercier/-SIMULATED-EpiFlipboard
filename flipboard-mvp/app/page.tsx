"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import MagazineCard from "../components/MagazineCard";
import Navbar from "../components/Navbar";

interface Magazine {
  id: string;
  title: string;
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
}

export default function Home() {
  const { data: session } = useSession();
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMagazines = async () => {
      try {
        const response = await fetch("/api/magazines", {
          credentials: "include", // Send cookies
        });
        if (response.ok) {
          const data = await response.json();
          setMagazines(data);
        }
      } catch (err) {
        console.error("Error fetching magazines:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMagazines();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-black dark:text-white">Your Flipboard</h1>
          <p className="text-zinc-600 dark:text-zinc-300 mt-2">Curated magazines and saved stories</p>
        </header>

        {!session?.user ? (
          <div className="text-center py-10">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-lg">Sign in to get started</p>
            <button
              onClick={() => signIn()}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
            >
              Sign In
            </button>
          </div>
        ) : (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-black dark:text-white">Magazines</h2>
              <Link href="/magazines" className="text-blue-600 hover:underline text-sm">
                View all →
              </Link>
            </div>
            {loading ? (
              <p className="text-zinc-600 dark:text-zinc-400">Loading magazines...</p>
            ) : magazines.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-400">No magazines yet. <Link href="/magazines" className="text-blue-600 hover:underline">Create one</Link> to get started.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {magazines.slice(0, 6).map((magazine) => (
                  <Link key={magazine.id} href={`/magazines/${magazine.id}`}>
                    <MagazineCard magazine={magazine} />
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
