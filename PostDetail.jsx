import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import './PostDetail.css';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    const { data } = await supabase.from('posts').select('*').eq('id', id).single();
    setPost(data);
  };

  const fetchComments = async () => {
    const { data } = await supabase.from('comments').select('*').eq('post_id', id).order('created_at', { ascending: false });
    setComments(data);
  };

  const handleUpvote = async () => {
    await supabase.rpc('increment_upvotes', { post_id_input: id });
    fetchPost();
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;
    await supabase.from('comments').insert([{ post_id: id, content: newComment }]);
    setNewComment('');
    fetchComments();
  };

  const handleDelete = async () => {
    await supabase.from('posts').delete().eq('id', id);
    navigate('/');
  };

  if (!post) return <p>Loading...</p>;

  return (
  <div className='main-container'>
    <div className="detail-container">
      <h1>{post.title}</h1>
      <p className="timestamp">{new Date(post.created_at).toLocaleString()}</p>
      {post.image_url && <img src={post.image_url} alt="Post visual" className="post-image" />}
      <p>{post.content}</p>

      <div className="detail-buttons">
        <button onClick={handleUpvote}>Upvote ({post.upvotes})</button>
        <button onClick={() => navigate(`/edit/${post.id}`)}>Edit</button>
        <button onClick={handleDelete}>Delete</button>
      </div>

      <h2>Comments</h2>
      {comments.map(comment => (
        <div key={comment.id} className="comment">
          <p>{comment.content}</p>
          <small>{new Date(comment.created_at).toLocaleString()}</small>
        </div>
      ))}

      <textarea
        placeholder="Leave a comment"
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
      />
      <button onClick={handleComment}>Submit</button>
    </div>
    </div>
  );
}