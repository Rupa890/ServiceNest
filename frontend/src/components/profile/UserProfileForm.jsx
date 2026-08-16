import React, { useState } from 'react';
import Button from '../ui/Button';
import api from '../../services/api';

const UserProfileForm = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || ''
  });
  
  const [locationData, setLocationData] = useState({
    lat: user?.currentLocation?.coordinates?.[1] || '',
    lng: user?.currentLocation?.coordinates?.[0] || ''
  });

  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await api.put('/users/profile', formData);
      onUpdate(res.data.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleLocationSubmit = async (e) => {
    e.preventDefault();
    if (!locationData.lat || !locationData.lng) return;
    setLocLoading(true);
    setMessage('');
    try {
      const res = await api.put('/users/location', {
        lat: parseFloat(locationData.lat),
        lng: parseFloat(locationData.lng)
      });
      // The API might just return the updated location, so we merge it
      onUpdate({ ...user, currentLocation: res.data.data });
      setMessage('Location updated successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update location');
    } finally {
      setLocLoading(false);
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

      {/* Profile Form */}
      <form onSubmit={handleProfileSubmit} style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Personal Information</h3>
        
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

      {/* Location Form */}
      <form onSubmit={handleLocationSubmit} style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Saved Location</h3>
        
        <div className="grid md:grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Latitude</label>
            <input 
              type="number" 
              step="any"
              value={locationData.lat} 
              onChange={e => setLocationData({...locationData, lat: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Longitude</label>
            <input 
              type="number" 
              step="any"
              value={locationData.lng} 
              onChange={e => setLocationData({...locationData, lng: e.target.value})}
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>
        </div>
        
        <Button type="submit" variant="primary" disabled={locLoading}>
          {locLoading ? 'Saving...' : 'Update Location'}
        </Button>
      </form>
    </div>
  );
};

export default UserProfileForm;
