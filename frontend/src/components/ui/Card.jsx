import React from 'react';
import { motion } from 'framer-motion';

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
    <motion.div 
      style={{ ...baseStyle, ...style }} 
      className={className} 
      onClick={onClick}
      whileHover={onClick ? { y: -4, boxShadow: 'var(--shadow-lg)' } : {}}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

export default Card;
