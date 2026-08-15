import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { isAuthenticated, userType, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={{ padding: '1rem', background: '#f5f5f5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <Link to="/" style={{ textDecoration: 'none', color: '#333', fontWeight: 'bold' }}>ServiceNest</Link>
      </div>
      <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {!isAuthenticated ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <span style={{ borderLeft: '1px solid #ccc', margin: '0 0.5rem' }}></span>
            <Link to="/provider/login">Provider Login</Link>
            <Link to="/provider/register">Provider Register</Link>
          </>
        ) : (
          <>
            <span style={{ fontWeight: 'bold' }}>Hi, {user?.name} ({userType})</span>
            {userType === 'provider' ? (
              <Link to="/provider/dashboard">Dashboard</Link>
            ) : (
              <Link to="/dashboard">Dashboard</Link>
            )}
            <button onClick={handleLogout} style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}>Logout</button>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
