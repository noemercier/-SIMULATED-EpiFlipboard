import React from "react";

interface Magazine {
  id: string;
  title: string;
  user?: {
    name?: string | null;
    email?: string;
  };
  posts: Array<{
    id: string;
    title?: string;
    media?: Array<{
      url: string;
      type: string;
    }>;
  } | null>;
}

export default function MagazineCard({ magazine }: { magazine: Magazine }) {
  const postCount = magazine.posts?.length || 0;
  const authorName = magazine.user?.name || magazine.user?.email || "Anonymous";
  
  // Get first image from posts for thumbnail
  const firstImage = magazine.posts
    ?.filter((p): p is NonNullable<typeof p> => p !== null && p !== undefined)
    ?.flatMap(p => p.media || [])
    .find(m => m.type === "IMAGE")?.url;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 h-36 w-full overflow-hidden rounded-md bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900">
        {firstImage ? (
          <img src={firstImage} alt={magazine.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="text-3xl mb-1">📰</div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No posts yet</p>
            </div>
          </div>
        )}
      </div>
      <h3 className="text-lg font-semibold text-black dark:text-white">{magazine.title}</h3>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-500">by {authorName}</p>
      </div>
    </div>
  );
}
