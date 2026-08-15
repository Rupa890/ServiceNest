import React from 'react';

const Card = ({ children, className = '', onClick, style = {} }) => {
  const baseStyle = {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--color-border)',
    overflow: 'hidden',
    transition: onClick ? 'transform 0.2s, box-shadow 0.2s' : 'none',
    cursor: onClick ? 'pointer' : 'default',
  };

  return (
    <div 
      style={{ ...baseStyle, ...style }} 
      className={className} 
      onClick={onClick}
      onMouseEnter={(e) => onClick && (e.currentTarget.style.transform = 'translateY(-2px)', e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
      onMouseLeave={(e) => onClick && (e.currentTarget.style.transform = 'none', e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}
    >
      {children}
    </div>
  );
};

export default Card;
