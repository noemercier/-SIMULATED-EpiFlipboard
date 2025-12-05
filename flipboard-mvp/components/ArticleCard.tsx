import React from "react";
import Link from "next/link";

export default function ArticleCard({ article }: { article: { id: string; title: string; url: string; thumbnail?: string | null } }) {
  return (
    <article className="flex w-full gap-4 rounded-md border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-[#0b0b0b]">
      {article.thumbnail ? (
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="hidden sm:block">
          <img src={String(article.thumbnail)} alt={article.title} className="h-24 w-40 shrink-0 rounded-md object-cover" />
        </a>
      ) : (
        <div className="hidden sm:flex h-24 w-40 items-center justify-center rounded-md bg-zinc-100 text-zinc-400">No image</div>
      )}

      <div className="flex flex-1 flex-col">
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-lg font-semibold text-black dark:text-white">
          {article.title}
        </a>
        <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{article.url}</div>
      </div>
    </article>
  );
}
