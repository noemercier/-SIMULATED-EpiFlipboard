"use client";

import React from "react";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-black dark:text-white">
            Flipboard‑MVP
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/magazines" className="text-sm text-zinc-600 hover:underline dark:text-zinc-300">
              Magazines
            </Link>
            {session?.user && (
              <>
                <Link href="/suivi" className="text-sm text-zinc-600 hover:underline dark:text-zinc-300">
                  📰 Suivi
                </Link>
                <Link href="/enregistres" className="text-sm text-zinc-600 hover:underline dark:text-zinc-300">
                  🔖 Enregistrés
                </Link>
              </>
            )}
          </div>
        </div>
        <div>
          {session?.user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-zinc-600 dark:text-zinc-300">{session.user.name ?? session.user.email}</span>
              <button onClick={() => signOut()} className="text-sm text-blue-600">
                Sign out
              </button>
            </div>
          ) : (
            <button onClick={() => signIn()} className="text-sm text-blue-600">
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
