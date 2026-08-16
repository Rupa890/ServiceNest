import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import Button from '../ui/Button';

const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link to={to} style={{ position: 'relative', textDecoration: 'none', color: isActive ? 'var(--color-primary)' : 'var(--color-text)', fontWeight: '500', padding: '0.5rem 0' }}>
      {children}
      {isActive && (
        <motion.div
          layoutId="header-underline"
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', backgroundColor: 'var(--color-primary)', borderRadius: '2px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </Link>
  );
};

const Header = () => {
  const { isAuthenticated, userType, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{ 
        padding: '1rem var(--spacing-6)', 
        background: 'rgba(255, 255, 255, 0.8)', 
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}
    >
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '1.5rem', letterSpacing: '-0.5px' }}>Fixora</Link>
      </motion.div>
      <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {!isAuthenticated ? (
          <>
            <NavLink to="/providers">Find Providers</NavLink>
            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--color-border)' }}></div>
            <Link to="/login" style={{ color: 'var(--color-text)', fontWeight: '500' }}>Log in</Link>
            <Link to="/register"><Button variant="primary">Sign up</Button></Link>
          </>
        ) : (
          <>
            <NavLink to="/providers">Find Providers</NavLink>
            {userType === 'provider' ? (
              <NavLink to="/provider/dashboard">Dashboard</NavLink>
            ) : user?.role === 'admin' ? (
              <NavLink to="/admin/dashboard">Admin</NavLink>
            ) : (
              <NavLink to="/dashboard">Dashboard</NavLink>
            )}
            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--color-border)' }}></div>
            <span style={{ fontWeight: '500', color: 'var(--color-text-muted)' }}>{user?.name}</span>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </>
        )}
      </nav>
    </motion.header>
  );
};

export default Header;
