import React from 'react';

const Input = ({ label, error, ...props }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-1)', width: '100%' }}>
      {label && <label style={{ fontWeight: '500', fontSize: '0.875rem' }}>{label}</label>}
      <input
        style={{
          padding: '0.5rem 0.75rem',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          outline: 'none',
          transition: 'border-color 0.2s',
          width: '100%'
        }}
        onFocus={(e) => !error && (e.target.style.borderColor = 'var(--color-primary)')}
        onBlur={(e) => !error && (e.target.style.borderColor = 'var(--color-border)')}
        {...props}
      />
      {error && <span style={{ color: 'var(--color-danger)', fontSize: '0.75rem' }}>{error}</span>}
    </div>
  );
};

export default Input;
