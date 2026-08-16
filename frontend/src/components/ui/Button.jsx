import React from 'react';
import { motion } from 'framer-motion';
import { hoverScale } from '../../animations/scale';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = {
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '500',
    cursor: 'pointer',
    border: 'none',
    transition: 'background-color 0.2s',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  };

  const variants = {
    primary: {
      backgroundColor: 'var(--color-primary)',
      color: 'white',
    },
    secondary: {
      backgroundColor: 'var(--color-secondary)',
      color: 'var(--color-text)',
    },
    outline: {
      backgroundColor: 'transparent',
      border: '1px solid var(--color-border)',
      color: 'var(--color-text)',
    },
    danger: {
      backgroundColor: 'var(--color-danger)',
      color: 'white',
    }
  };

  const style = { ...baseStyle, ...variants[variant] };

  const isPrimary = variant === 'primary';
  const glowShadow = isPrimary ? { boxShadow: 'var(--shadow-glow)' } : {};

  return (
    <motion.button 
      style={{ ...style, ...glowShadow }} 
      className={className} 
      {...hoverScale}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
