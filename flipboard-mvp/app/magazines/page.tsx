"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import Navbar from "../../components/Navbar";
import MagazineCard from "../../components/MagazineCard";
import CreateMagazineForm from "../../components/CreateMagazineForm";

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

export default function MagazinesPage() {
  const { data: session } = useSession();
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMagazines = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/magazines", {
        credentials: "include", // Send cookies
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("API error:", response.status, errorData);
        throw new Error(errorData.error || `Failed to fetch magazines (${response.status})`);
      }
      const data = await response.json();
      setMagazines(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load magazines";
      setError(message);
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMagazines();
  }, []);

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <div className="text-center py-10">
            <h2 className="text-2xl font-bold mb-4">Please sign in to view magazines</h2>
            <button
              onClick={() => signIn()}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
            >
              Sign In
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-black dark:text-white">Magazines</h1>
          <p className="text-zinc-600 dark:text-zinc-300 mt-2">Create and explore magazines</p>
        </header>

        <CreateMagazineForm onCreated={fetchMagazines} />

        {error && (
          <div className="mb-6 rounded-md bg-red-50 dark:bg-red-900/20 p-4">
            <p className="text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-10">
            <p className="text-zinc-600 dark:text-zinc-400">Loading magazines...</p>
          </div>
        ) : magazines.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">No magazines yet. Create your first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {magazines.map((magazine) => (
              <Link key={magazine.id} href={`/magazines/${magazine.id}`}>
                <MagazineCard magazine={magazine} />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
