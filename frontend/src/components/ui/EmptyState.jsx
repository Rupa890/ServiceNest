import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ message = 'No results found.', icon = <FiInbox size={48} /> }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--spacing-8)',
      color: 'var(--color-text-muted)',
      textAlign: 'center'
    }}>
      <div style={{ marginBottom: 'var(--spacing-4)', opacity: 0.5 }}>
        {icon}
      </div>
      <p style={{ fontSize: '1.125rem' }}>{message}</p>
    </div>
  );
};

export default EmptyState;
