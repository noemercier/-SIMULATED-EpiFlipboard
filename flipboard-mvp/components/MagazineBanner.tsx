"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

interface MagazineBannerProps {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  stats: {
    readers: number;
    views: number;
    followers: number;
    posts: number;
  };
  isFollowing?: boolean;
  onFollowChange?: () => void;
  isOwner?: boolean;
  onCreatePost?: () => void;
}

export default function MagazineBanner({
  id,
  title,
  description,
  imageUrl,
  stats,
  isFollowing = false,
  onFollowChange,
  isOwner = false,
  onCreatePost,
}: MagazineBannerProps) {
  const { data: session } = useSession();
  const [following, setFollowing] = useState(isFollowing);
  const [loading, setLoading] = useState(false);

  const handleToggleFollow = async () => {
    if (!session) {
      alert("Please sign in to follow magazines");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/magazines/${id}/follow`, {
        method: following ? "DELETE" : "POST",
        credentials: "include",
      });

      if (res.ok) {
        setFollowing(!following);
        onFollowChange?.();
      } else {
        const error = await res.json().catch(() => ({ error: "Unknown error" }));
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      console.error("Error toggling follow:", err);
      alert(`Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative h-80 w-full overflow-hidden rounded-lg shadow-lg"
      style={{
        backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative flex h-full flex-col justify-between p-6 text-white">
        {/* Top: Magazine Icon */}
        <div>
          <div className="inline-block rounded-full bg-red-500 p-3">
            <span className="text-xl">📰</span>
          </div>
        </div>

        {/* Bottom: Title, Description, Stats, and Follow Button */}
        <div>
          <h1 className="mb-2 text-4xl font-bold">{title}</h1>
          {description && <p className="mb-6 text-sm text-gray-200">{description}</p>}

          {/* Stats */}
          <div className="mb-6 flex gap-6 text-sm">
            <div className="flex flex-col">
              <span className="font-semibold">{stats.readers.toLocaleString()}</span>
              <span className="text-xs text-gray-300">Lecteurs</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold">{stats.views.toLocaleString()}</span>
              <span className="text-xs text-gray-300">Vues</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold">{stats.followers.toLocaleString()}</span>
              <span className="text-xs text-gray-300">Abonnés</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold">{stats.posts.toLocaleString()}</span>
              <span className="text-xs text-gray-300">Articles</span>
            </div>
          </div>

          {/* Follow Button */}
          <div className="flex gap-3">
            <button
              onClick={handleToggleFollow}
              disabled={loading}
              className={`rounded px-6 py-2 font-semibold transition-colors ${
                following
                  ? "bg-white/20 text-white hover:bg-white/30"
                  : "bg-white text-black hover:bg-gray-100"
              } disabled:opacity-50`}
            >
              {following ? "Suivant" : "Suivre"}
            </button>

            {isOwner && (
              <button
                onClick={onCreatePost}
                className="rounded bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-2 font-semibold text-white hover:from-blue-600 hover:to-purple-600 transition-all"
              >
                ➕ Ajouter Article
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
