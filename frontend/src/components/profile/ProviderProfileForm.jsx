import React, { useState } from 'react';
import Button from '../ui/Button';
import api from '../../services/api';

const ProviderProfileForm = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
    experience: user?.experience || '',
    serviceArea: user?.serviceArea?.radius || 10
  });

  const [availability, setAvailability] = useState(user?.availability?.isAvailable || false);
  const [loading, setLoading] = useState(false);
  const [availLoading, setAvailLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const payload = {
        ...formData,
        serviceArea: { radius: Number(formData.serviceArea) }
      };
      const res = await api.put('/providers/profile', payload);
      onUpdate(res.data.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const toggleAvailability = async () => {
    setAvailLoading(true);
    setMessage('');
    try {
      const res = await api.put('/providers/availability');
      setAvailability(res.data.data.isAvailable);
      onUpdate({ ...user, availability: { ...user.availability, isAvailable: res.data.data.isAvailable } });
      setMessage(res.data.data.isAvailable ? 'You are now Online.' : 'You are now Offline.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update availability');
    } finally {
      setAvailLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {message && (
        <div style={{ padding: '1rem', backgroundColor: message.includes('Failed') ? '#fee2e2' : '#dcfce7', color: message.includes('Failed') ? '#b91c1c' : '#15803d', borderRadius: 'var(--radius-md)' }}>
          {message}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Availability Status</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Turn this off if you are busy or done for the day.</p>
        </div>
        <Button 
          variant={availability ? 'success' : 'gray'} 
          onClick={toggleAvailability}
          disabled={availLoading}
        >
          {availability ? 'Available' : 'Busy'}
        </Button>
      </div>

      <form onSubmit={handleProfileSubmit} style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Professional Profile</h3>
        
        <div className="grid md:grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Full Name</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phone Number</label>
            <input 
              type="text" 
              value={formData.phone} 
              onChange={e => setFormData({...formData, phone: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Experience (Years)</label>
            <input 
              type="number" 
              value={formData.experience} 
              onChange={e => setFormData({...formData, experience: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Service Area Radius (km)</label>
            <input 
              type="number" 
              value={formData.serviceArea} 
              onChange={e => setFormData({...formData, serviceArea: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
        </div>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Avatar URL</label>
          <input 
            type="text" 
            value={formData.avatar} 
            onChange={e => setFormData({...formData, avatar: e.target.value})}
            placeholder="https://example.com/avatar.jpg"
            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
          />
        </div>

        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Profile'}
        </Button>
      </form>
    </div>
  );
};

export default ProviderProfileForm;
