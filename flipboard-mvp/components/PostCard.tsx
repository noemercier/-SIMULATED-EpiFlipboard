"use client";

import { useState } from "react";
import Link from "next/link";

interface PostCardProps {
  id: string;
  title: string;
  body?: string;
  author: { id: string; name?: string; email: string };
  media: Array<{ id: string; type: string; url: string }>;
  _count: { comments: number; likes: number; saves: number };
  liked?: boolean;
  saved?: boolean;
  onLike?: () => void;
  onSave?: () => void;
  magazineId?: string;
  magazineName?: string;
}

export default function PostCard({
  id,
  title,
  body,
  author,
  media,
  _count,
  liked = false,
  saved = false,
  onLike,
  onSave,
  magazineId,
  magazineName,
}: PostCardProps) {
  const [localLiked, setLocalLiked] = useState(liked);
  const [localSaved, setSaved] = useState(saved);

  const handleLike = async () => {
    try {
      const response = await fetch(`/api/posts/${id}/likes`, { method: localLiked ? 'DELETE' : 'POST', credentials: "include" });
      if (response.ok) {
        setLocalLiked(!localLiked);
        onLike?.();
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/posts/${id}/saves`, { method: localSaved ? 'DELETE' : 'POST', credentials: "include" });
      if (response.ok) {
        setSaved(!localSaved);
        onSave?.();
      }
    } catch (err) {
      console.error('Error toggling save:', err);
    }
  };

  const handleExport = () => {
    // Copy post link to clipboard
    const postUrl = `${window.location.origin}/posts/${id}`;
    navigator.clipboard.writeText(postUrl);
    alert('Post link copied to clipboard!');
  };

  const firstImage = media.find((m) => m.type === 'IMAGE');

  return (
    <div className="group overflow-hidden rounded-lg bg-zinc-900 border border-zinc-800 shadow-lg hover:shadow-xl transition-shadow dark:bg-zinc-950">
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-zinc-800">
        {firstImage && (
          <img
            src={firstImage.url}
            alt={title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        
        {/* Magazine Badge */}
        {magazineName && (
          <div className="absolute top-3 left-3 bg-white/10 backdrop-blur-sm rounded-lg p-2 flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
              M
            </div>
            <span className="text-white text-xs font-medium">{magazineName}</span>
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="p-4 flex flex-col h-auto">
        {/* Title */}
        <h3 className="text-base font-bold text-white line-clamp-2 mb-2">{title}</h3>

        {/* Description */}
        {body && (
          <p className="text-sm text-zinc-300 line-clamp-3 mb-2 flex-1">{body}</p>
        )}

        {/* Source/Credit */}
        <div className="text-xs text-zinc-400 mb-4">
          {author.name || author.email}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2 border-t border-zinc-700 pt-3 mt-auto">
          {/* Like Button */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 px-3 py-2 rounded transition-colors text-sm font-medium ${
              localLiked
                ? 'text-red-400 bg-red-400/10'
                : 'text-zinc-400 hover:text-red-400 hover:bg-red-400/10'
            }`}
          >
            <span className="text-base">❤️</span>
            <span className="text-xs">{_count.likes}</span>
          </button>

          {/* Comment Button */}
          <Link
            href={`/posts/${id}`}
            className="flex items-center gap-1 px-3 py-2 rounded transition-colors text-sm font-medium text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10"
          >
            <span className="text-base">💬</span>
            <span className="text-xs">{_count.comments}</span>
          </Link>

          {/* Export/Share Button */}
          <button
            onClick={handleExport}
            className="flex items-center gap-1 px-3 py-2 rounded transition-colors text-sm font-medium text-zinc-400 hover:text-teal-400 hover:bg-teal-400/10 ml-auto"
            title="Export link"
          >
            <span className="text-base">📤</span>
          </button>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className={`flex items-center px-3 py-2 rounded transition-colors text-sm font-medium ${
              localSaved
                ? 'text-yellow-400 bg-yellow-400/10'
                : 'text-zinc-400 hover:text-yellow-400 hover:bg-yellow-400/10'
            }`}
            title="Save post"
          >
            <span className="text-base">🔖</span>
          </button>
        </div>
      </div>
    </div>
  );
}
