import PostCard from './PostCard';
import Spinner from '../common/Spinner';

export default function PostFeed({ posts, loading, hasMore, onLoadMore, onDelete, emptyMessage }) {
  if (loading && posts.length === 0) {
    return <Spinner size="lg" />;
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="text-5xl mb-4">🕊️</div>
        <p className="text-gray-400">{emptyMessage || 'No posts yet. Be the first to post!'}</p>
      </div>
    );
  }

  return (
    <div>
      {posts.map(post => (
        <PostCard key={post._id} post={post} onDelete={onDelete} />
      ))}
      {hasMore && (
        <div className="p-4 text-center">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="text-saffron-500 hover:text-saffron-400 text-sm font-medium disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
      {!hasMore && posts.length > 0 && (
        <div className="p-6 text-center text-gray-600 text-sm">
          You've reached the end 🇮🇳
        </div>
      )}
    </div>
  );
}
