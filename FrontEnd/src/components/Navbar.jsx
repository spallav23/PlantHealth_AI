import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../Store/authSlice';
import { Menu, X, User, LogOut, LayoutDashboard, Leaf, History, Settings } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Leaf className="navbar-logo" />
          <span>PlantHealth AI</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <Link to="/analyze" className="navbar-link">
                Analyze
              </Link>
              <Link to="/history" className="navbar-link">
                <History size={18} />
                History
              </Link>
              <Link to="/profile" className="navbar-link">
                <User size={18} />
                Profile
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="navbar-link admin-link">
                  <LayoutDashboard size={18} />
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-secondary">
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="navbar-mobile">
          {isAuthenticated ? (
            <>
              <Link to="/analyze" className="navbar-mobile-link" onClick={() => setIsMenuOpen(false)}>
                Analyze
              </Link>
              <Link to="/history" className="navbar-mobile-link" onClick={() => setIsMenuOpen(false)}>
                <History size={18} />
                History
              </Link>
              <Link to="/profile" className="navbar-mobile-link" onClick={() => setIsMenuOpen(false)}>
                <User size={18} />
                Profile
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="navbar-mobile-link admin-link" onClick={() => setIsMenuOpen(false)}>
                  <LayoutDashboard size={18} />
                  Admin Dashboard
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-secondary w-full">
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-mobile-link" onClick={() => setIsMenuOpen(false)}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary w-full" onClick={() => setIsMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
