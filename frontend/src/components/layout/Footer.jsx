import React from 'react';

const Footer = () => {
  return (
    <footer style={{ padding: '1rem', background: '#f5f5f5', marginTop: 'auto' }}>
      <p>&copy; {new Date().getFullYear()} ServiceNest. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
