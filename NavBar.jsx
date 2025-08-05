import { Link, useLocation, useNavigate } from 'react-router-dom';
import './NavBar.css';

export default function NavBar({ search, setSearch }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">Portfolium</Link>

        <input
          type="text"
          placeholder="🔎 Search posts..."
          value={search}
          onChange={handleSearch}
          className="nav-search"
        />

        <div className="nav-links">
          <Link to="/new"> + Create Post</Link>
        </div>
      </div>
    </nav>
  );
}
