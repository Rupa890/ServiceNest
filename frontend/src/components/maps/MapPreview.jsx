import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { FiMapPin } from 'react-icons/fi';

const MapPreview = ({ lat, lng, address }) => {
  const [displayAddress, setDisplayAddress] = useState(address);
  const [loading, setLoading] = useState(!address);

  useEffect(() => {
    const fetchAddress = async () => {
      if (!address && lat && lng) {
        try {
          const res = await api.get(`/maps/reverse-geocode?lat=${lat}&lng=${lng}`);
          if (res.data.success && res.data.data.results?.[0]) {
            setDisplayAddress(res.data.data.results[0].formatted_address);
          }
        } catch (error) {
          console.error('Failed to reverse geocode', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    
    fetchAddress();
  }, [lat, lng, address]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      style={{
      width: '100%',
      height: '200px',
      backgroundColor: '#e5e7eb',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--color-text-muted)',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Fallback pattern background to look like a map */}
      <motion.div 
        animate={{ backgroundPosition: ['0px 0px', '20px 20px'] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
        style={{
        position: 'absolute',
        inset: -20,
        opacity: 0.1,
        backgroundImage: 'radial-gradient(var(--color-primary) 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }} />
      
      <motion.div 
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ zIndex: 1, color: 'var(--color-primary)' }}
      >
        <FiMapPin size={32} style={{ marginBottom: '0.5rem' }} />
      </motion.div>
      <div style={{ zIndex: 1, padding: '0 1rem', textAlign: 'center' }}>
        <p style={{ fontWeight: '500', color: 'var(--color-text)' }}>Service Location</p>
        <p style={{ fontSize: '0.875rem' }}>
          {loading ? 'Loading address...' : (displayAddress || 'Location coordinates hidden')}
        </p>
      </div>
    </motion.div>
  );
};

export default MapPreview;
