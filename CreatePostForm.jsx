import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import './CreatePostForm.css';

export default function CreatePostForm() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    const { data, error } = await supabase.from('posts').insert([
      { title, content, image_url: imageUrl }
    ]);

    if (error) {
      setError(error.message);
    } else {
      setTitle('');
      setContent('');
      setImageUrl('');
      setError(null);
      navigate('/');
    }
  };

  return (
  <div className='main-container'>
    <form onSubmit={handleSubmit} className="form-container">
      <h2>Create a New Post</h2>

      {error && <p className="error-text">{error}</p>}

      <input
        type="text"
        placeholder="Post title (required)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <textarea
        placeholder="Additional content (optional)"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <input
        type="text"
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />

      <button type="submit">Submit Post</button>
    </form>
  </div>
  );
}