import { useEffect, useMemo, useState } from 'react';
import {createPost,deletePost,fetchPosts,type Post,type PostInput,updatePost,} from '../lib/api';


export function usePosts(searchTerm: string) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function reloadPosts() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchPosts();
      setPosts(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Error al cargar posts');
    } finally {
      setLoading(false);
    }
  };

  async function createNewPost(input: PostInput) {
    try {
      setSaving(true);
      setError('');
      const created = await createPost(input);
      setPosts((prev) => [created, ...prev]);
      return created;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Error al crear post');
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  async function editPost(postId: number, input: PostInput) {
    try {
      setSaving(true);
      setError('');
      const updated = await updatePost(postId, input);
      setPosts((prev) => prev.map((post) => (post.id === postId ? updated : post)));
      return updated;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Error al editar post');
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  async function removePost(postId: number) {
    try {
      setSaving(true);
      setError('');
      await deletePost(postId);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Error al eliminar post');
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      try {
        setLoading(true);
        setError('');
        const data = await fetchPosts();
        if (active) setPosts(data);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Error al cargar posts');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPosts();

    return () => {
      active = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) return posts;

    return posts.filter((post) => post.title.toLowerCase().includes(normalized));
  }, [posts, searchTerm]);

  return {
    posts,
    filteredPosts,
    loading,
    saving,
    error,
    reloadPosts,
    createNewPost,
    editPost,
    removePost,
  };
}
