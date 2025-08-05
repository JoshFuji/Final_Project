import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Link } from 'react-router-dom';
import './PostFeed.css';
import CreatePostForm from './CreatePostForm';

export default function PostFeed({ search }) {
  const [posts, setPosts] = useState([]);
  const [sortBy, setSortBy] = useState('created_at');
  const [commentCounts, setCommentCounts] = useState({});
  const [likedPosts, setLikedPosts] = useState(new Set());


  useEffect(() => {
    fetchPosts();
  }, [sortBy, search]);

  const handleUpvote = async (id) => {
    if (likedPosts.has(id)) return;
    await supabase.rpc('increment_upvotes', { post_id_input: id });
    setLikedPosts(new Set([...likedPosts, id]));
    fetchPosts();
  };


const fetchPosts = async () => {
  let query = supabase.from('posts').select('*');

  if (sortBy === 'created_at_asc') {
    query = query.order('created_at', { ascending: true });
  } else if (sortBy === 'upvotes') {
    query = query.order('upvotes', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  if (search.trim()) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data, error } = await query; // ← Only await here!

  if (!error) {
    setPosts(data);

    const { data: commentsData, error: commentError } = await supabase
      .from('comments')
      .select('post_id');

    if (!commentError) {
      const counts = {};
      commentsData.forEach((c) => {
        counts[c.post_id] = (counts[c.post_id] || 0) + 1;
      });
      setCommentCounts(counts);
    }
  } else {
    console.error(error.message);
  }
};


  return (
    <div className="post-feed-container">
      {/* <div className="create-post-button">
        <Link to="/new">
          <button>Create New Post</button>
        </Link>
      </div> */}

      <div className="post-feed-controls">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="p-2 border rounded"
        >
          <option value="created_at">Newest</option>
          <option value="created_at_asc">Oldest</option>
          <option value="upvotes">Top (Upvotes)</option>
        </select>
      </div>

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id} className="post-card">
            <Link to={`/post/${post.id}`}>
              <h2>{post.title}</h2>
              <p>{new Date(post.created_at).toLocaleString()}</p>

              {post.image_url && (
                <img src={post.image_url} alt="Post" className="post-thumbnail" />
              )}
            </Link>

            <div className="post-meta">
              <p>Upvotes: {post.upvotes}</p>
              <p>Comments: {commentCounts[post.id] || 0}</p>
              <button
                onClick={() => handleUpvote(post.id)}
                disabled={likedPosts.has(post.id)}
              >
                👍 Like
              </button>

            </div>
          </li>

        ))}
      </ul>
    </div>
  );
}
