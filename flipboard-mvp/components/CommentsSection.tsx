"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Comment {
  id: string;
  content: string;
  author: { id: string; name?: string; email: string };
  createdAt: string;
}

interface CommentsSectionProps {
  postId: string;
}

export default function CommentsSection({ postId }: CommentsSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      const data = await res.json();
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: newComment }),
      });

      if (res.ok) {
        setNewComment("");
        await fetchComments();
      } else {
        const error = await res.json().catch(() => ({ error: "Unknown error" }));
        alert(`Failed to add comment: ${error.error || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      alert(`Error: ${err}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h3 className="mb-4 text-lg font-semibold text-black dark:text-white">Comments ({comments.length})</h3>

      {session ? (
        <form onSubmit={handleAddComment} className="mb-6 space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            rows={2}
            className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
          />
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </form>
      ) : (
        <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">Sign in to add a comment</p>
      )}

      {loading ? (
        <p className="text-zinc-600 dark:text-zinc-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border-l-2 border-zinc-200 pl-4 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-black dark:text-white">
                  {comment.author.name || comment.author.email}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </p>
              </div>
              <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
