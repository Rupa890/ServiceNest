import React from 'react';
import { motion } from 'framer-motion';

const Skeleton = ({ width = '100%', height = '20px', borderRadius = 'var(--radius-md)', style = {}, className = '' }) => {
  return (
    <motion.div
      className={className}
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: 'var(--color-border)',
        ...style
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
};

export default Skeleton;
