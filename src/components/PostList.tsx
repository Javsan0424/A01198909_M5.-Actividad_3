import type { Post } from '../lib/api';

type PostListProps = {
  posts: Post[];
  selectedPostId: number | null;
  onSelectPost: (post: Post) => void;
  onEditPost: (post: Post) => void;
  onDeletePost: (post: Post) => Promise<void>;
  loading: boolean;
  error: string;
  saving: boolean;
};


export default function PostList({ posts, selectedPostId, onSelectPost, loading, error }: PostListProps) {
  if (loading) {
    return <section className="panel"><p>Cargando publicaciones...</p></section>;
  }

  if (error) {
    return <section className="panel"><p className="error-text">{error}</p></section>;
  }

  if (!posts.length) {
    return <section className="panel"><p>No hay publicaciones que coincidan con la busqueda.</p></section>;
  }

  return (
    <section className="panel post-list">
      {posts.map((post) => (
        <button
          key={post.id}
          type="button"
          className={`post-card ${selectedPostId === post.id ? 'selected' : ''}`}
          onClick={() => onSelectPost(post)}
        >
          <span className="post-card-id">Post #{post.id}</span>
          <strong>{post.title}</strong>
          <p>{post.body.slice(0, 110)}...</p>
        </button>
      ))}
    </section>
  );
}
