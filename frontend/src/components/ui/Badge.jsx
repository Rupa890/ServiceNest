import React from 'react';

const Badge = ({ children, variant = 'primary' }) => {
  const variants = {
    primary: { background: '#e0f2fe', color: '#0369a1' },
    success: { background: '#dcfce7', color: '#15803d' },
    warning: { background: '#fef3c7', color: '#b45309' },
    gray: { background: '#f3f4f6', color: '#374151' }
  };

  const style = variants[variant] || variants.primary;

  return (
    <span style={{
      ...style,
      padding: '0.125rem 0.5rem',
      borderRadius: 'var(--radius-full)',
      fontSize: '0.75rem',
      fontWeight: '600',
      display: 'inline-block'
    }}>
      {children}
    </span>
  );
};

export default Badge;
