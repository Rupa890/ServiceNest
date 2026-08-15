import React, { useState } from 'react';
import api from '../../services/api';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { FiX } from 'react-icons/fi';

const OTPModal = ({ bookingId, isOpen, onClose, onSuccess }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleStart = async () => {
    if (!otp || otp.length < 4) {
      setError('Please enter a valid OTP');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.put(`/bookings/${bookingId}/start`, { otp });
      if (res.data.success) {
        onSuccess(res.data.data);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start service. Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface)', width: '100%', maxWidth: '400px',
        borderRadius: 'var(--radius-lg)', padding: '2rem',
        boxShadow: 'var(--shadow-lg)', position: 'relative'
      }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }}>
          <FiX />
        </button>
        
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>Start Service</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
          Please enter the OTP provided by the customer to start this service.
        </p>
        
        {error && <div style={{ color: 'var(--color-danger)', backgroundColor: '#fee2e2', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>}
        
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            maxLength="4"
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
            style={{ 
              fontSize: '2rem', letterSpacing: '0.5rem', textAlign: 'center', 
              padding: '1rem', width: '100%', borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--color-border)', outline: 'none' 
            }}
            placeholder="0000"
          />
        </div>
        
        <Button variant="primary" style={{ width: '100%' }} onClick={handleStart} disabled={loading || otp.length < 4}>
          {loading ? <Spinner size="20px" color="white" /> : 'Verify & Start'}
        </Button>
      </div>
    </div>
  );
};

export default OTPModal;
