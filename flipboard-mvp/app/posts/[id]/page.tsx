"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Navbar from "../../../components/Navbar";
import CommentsSection from "../../../components/CommentsSection";

interface Post {
  id: string;
  title: string;
  body?: string;
  author: { id: string; name?: string; email: string };
  media: Array<{ id: string; type: string; url: string }>;
  _count: { comments: number; likes: number; saves: number };
  liked?: boolean;
  saved?: boolean;
  createdAt: string;
}

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session } = useSession();
  const [postId, setPostId] = useState<string>("");
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [localLiked, setLocalLiked] = useState(false);
  const [localSaved, setLocalSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const { id } = await params;
      setPostId(id);
      await fetchPost(id);
    })();
  }, [params]);

  const fetchPost = async (id: string) => {
    try {
      const res = await fetch(`/api/posts?postId=${id}`, {
        credentials: "include",
      });
      const data = await res.json();
      const foundPost = data.posts?.[0];
      if (foundPost) {
        setPost(foundPost);
        setLocalLiked(foundPost.liked || false);
        setLocalSaved(foundPost.saved || false);
      }
    } catch (err) {
      console.error("Error fetching post:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}/likes`, {
        method: localLiked ? "DELETE" : "POST",
        credentials: "include",
      });
      if (response.ok) {
        setLocalLiked(!localLiked);
        if (post) {
          setPost({
            ...post,
            _count: {
              ...post._count,
              likes: post._count.likes + (localLiked ? -1 : 1),
            },
          });
        }
      }
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}/saves`, {
        method: localSaved ? "DELETE" : "POST",
        credentials: "include",
      });
      if (response.ok) {
        setLocalSaved(!localSaved);
      }
    } catch (err) {
      console.error("Error toggling save:", err);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (!post) return <div className="p-4">Post not found</div>;

  const firstImage = post.media.find((m) => m.type === "IMAGE");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {firstImage && (
            <img
              src={firstImage.url}
              alt="Post image"
              className="mb-6 h-96 w-full rounded object-cover"
            />
          )}

          <h1 className="mb-2 text-3xl font-bold text-black dark:text-white">{post.title}</h1>

          <div className="mb-6 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div className="flex flex-col gap-1">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                By {post.author.name || post.author.email}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-500">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {post.body && <p className="mb-6 text-zinc-700 dark:text-zinc-300">{post.body}</p>}

          <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <div className="flex gap-4">
              <button
                onClick={handleLike}
                className={`text-sm font-medium ${
                  localLiked ? "text-red-500" : "text-zinc-600 hover:text-red-500"
                } dark:text-zinc-400`}
              >
                ❤️ {post._count.likes} {localLiked ? "Liked" : "Like"}
              </button>
              <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                💬 {post._count.comments} Comments
              </div>
            </div>
            <button
              onClick={handleSave}
              className={`text-sm font-medium ${
                localSaved ? "text-blue-500" : "text-zinc-600 hover:text-blue-500"
              } dark:text-zinc-400`}
            >
              🔖 {localSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        <CommentsSection postId={postId} />
      </main>
    </div>
  );
}
