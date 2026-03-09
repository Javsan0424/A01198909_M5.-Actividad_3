import { useMemo, useState } from 'react';
import SearchBar from './components/SearchBar';
import PostList from './components/PostList';
import PostDetail from './components/PostDetail';
import { useComments } from './hooks/useComments';
import { usePosts } from './hooks/usePosts';
import type { deletePost, Post, PostInput } from './lib/api';
import PostForm from './components/PostForm';

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const { comments, loading: commentsLoading, error: commentsError } = useComments(selectedPost?.id ?? null);

    const {
    posts,
    filteredPosts,
    loading,
    saving,
    error,
    createNewPost,
    editPost,
    removePost,
  } = usePosts(searchTerm);
  
  const stats = useMemo(() => {
    return {
      totalPosts: posts.length,
      filteredPosts: filteredPosts.length,
      selectedPostId: selectedPost?.id ?? 'Ninguno',
    };
  }, [posts.length, filteredPosts.length, selectedPost]);


  async function handleCreate(input: PostInput) {
    await createNewPost(input);
  }

  async function handleEdit(input: PostInput) {
    if (!editingPost) return;
    const updated = await editPost(editingPost.id, input);
    setSelectedPost(updated);
    setEditingPost(null);
  }

  async function handleDelete(post: Post) {
    const confirmed = window.confirm(`Eliminar el post #${post.id}?`);
    if (!confirmed) return;

    await removePost(post.id);

    if (selectedPost?.id === post.id) {
      setSelectedPost(null);
    }

    if (editingPost?.id === post.id) {
      setEditingPost(null);
    }
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">Practica React + TypeScript</p>
        <p className="eyebrow">Javier Santos Pérez - A01198909</p>
        <h1>Explorador de publicaciones</h1>
        <p>
          Consume una API publica con <code>fetch</code>, usa <code>useEffect</code> para cargar datos,
          filtra resultados con un formulario controlado y muestra comentarios de forma asincrona.
        </p>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total de posts</span>
          <strong>{stats.totalPosts}</strong>
        </article>
        <article className="stat-card">
          <span>Posts filtrados</span>
          <strong>{stats.filteredPosts}</strong>
        </article>
        <article className="stat-card">
          <span>Post seleccionado</span>
          <strong>{stats.selectedPostId}</strong>
        </article>
      </section>

      <div style={{ marginBottom: '20px' }}>
        <PostForm
          initialValues={editingPost ? { 
            userId: editingPost.userId, 
            title: editingPost.title, 
            body: editingPost.body 
          } : undefined}
          submitLabel={editingPost ? "Actualizar cambios" : "Crear nueva publicación"}
          loading={saving}
          onSubmit={editingPost ? handleEdit : handleCreate}
          onCancel={editingPost ? () => setEditingPost(null) : undefined}
        />
      </div>

      <SearchBar value={searchTerm} onChange={setSearchTerm} />

      <section className="layout">
        <PostList
          posts={filteredPosts}
          selectedPostId={selectedPost?.id ?? null}
          onSelectPost={setSelectedPost}
          onEditPost={setEditingPost}
          onDeletePost={handleDelete}
          loading={loading}
          error={error}
          saving={saving}
        />
        <div>

          <div className='flex'>
            {selectedPost && (
              <button 
                className="button-secondary"
                onClick={() => setEditingPost(selectedPost)}
              >
                Editar
              </button>
            )}

            {selectedPost && (
              <button 
                className="button-secondary"
                onClick={() => handleDelete(selectedPost)}
              >
                Eliminar
              </button>
            )}
          </div>
        

        <PostDetail
          post={selectedPost}
          comments={comments}
          commentsLoading={commentsLoading}
          commentsError={commentsError}
        />

        </div>
        
      </section>
    </main>
  );
}