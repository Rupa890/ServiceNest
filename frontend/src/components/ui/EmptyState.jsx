import React from 'react';
import { motion } from 'framer-motion';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ message = 'No results found.', icon = <FiInbox size={48} /> }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--spacing-8)',
        color: 'var(--color-text-muted)',
        textAlign: 'center'
      }}>
      <motion.div 
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ marginBottom: 'var(--spacing-4)', opacity: 0.5, color: 'var(--color-primary)' }}>
        {icon}
      </motion.div>
      <p style={{ fontSize: '1.125rem' }}>{message}</p>
    </motion.div>
  );
};

export default EmptyState;
