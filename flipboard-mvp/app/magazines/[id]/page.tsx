"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Navbar from "../../../components/Navbar";
import PostCard from "../../../components/PostCard";
import MagazineBanner from "../../../components/MagazineBanner";
import CreatePostModal from "../../../components/CreatePostModal";

export default function MagazinePage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session } = useSession();
  const [id, setId] = useState<string>("");
  const [magazine, setMagazine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    (async () => {
      const { id: magazineId } = await params;
      setId(magazineId);
      await fetchMagazine(magazineId);
      await fetchPosts(magazineId);
      // Increment view count
      await recordView(magazineId);
    })();
  }, [params]);

  const recordView = async (magazineId: string) => {
    try {
      await fetch(`/api/magazines/${magazineId}/view`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Error recording view:", err);
    }
  };

  const fetchMagazine = async (magazineId: string) => {
    try {
      const res = await fetch(`/api/magazines`, {
        credentials: "include",
      });
      const magazines = await res.json();
      const mag = magazines.find((m: any) => m.id === magazineId);
      setMagazine(mag);
    } catch (err) {
      console.error("Error fetching magazine:", err);
    }
  };

  const fetchPosts = async (magazineId: string) => {
    try {
      const res = await fetch(`/api/posts?magazineId=${magazineId}`);
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (data: {
    title: string;
    body: string;
    mediaUrl: string;
    mediaType: string;
  }) => {
    setSubmitting(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: data.title,
          body: data.body,
          magazineId: id,
          isPublic: true,
          media: data.mediaUrl
            ? [{ type: data.mediaType, url: data.mediaUrl, metadata: {} }]
            : [],
        }),
      });

      if (res.ok) {
        setShowCreateModal(false);
        fetchPosts(id);
      } else {
        const error = await res.json().catch(() => ({ error: "Unknown error" }));
        console.error("API Error:", error);
        alert(`Failed to create post: ${error.error || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Error creating post:", err);
      alert(`Error: ${err}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;

  const isOwner = session?.user && magazine && (session.user as any).id === magazine.user?.id;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        {magazine && (
          <div className="mb-8">
            <MagazineBanner
              id={magazine.id}
              title={magazine.title}
              description={magazine.description}
              stats={{
                readers: magazine.posts?.length || 0,
                views: magazine.viewCount || 0,
                followers: magazine._count?.followers || 0,
                posts: magazine.posts?.length || 0,
              }}
              isFollowing={magazine.isFollowing}
              onFollowChange={() => fetchMagazine(id)}
              isOwner={isOwner}
              onCreatePost={() => setShowCreateModal(true)}
            />
          </div>
        )}

        {/* Create Post Modal */}
        <CreatePostModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreatePost}
          isLoading={submitting}
        />

        <div>
          <h2 className="mb-4 text-2xl font-semibold">Posts</h2>
          {posts.length === 0 ? (
            <p className="text-zinc-600 dark:text-zinc-400">No posts yet. Create one to get started!</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  body={post.body}
                  author={post.author}
                  media={post.media}
                  _count={post._count}
                  liked={post.liked}
                  saved={post.saved}
                  onLike={() => fetchPosts(id)}
                  magazineId={magazine?.id}
                  magazineName={magazine?.title}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
