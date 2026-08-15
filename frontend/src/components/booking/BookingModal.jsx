import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Spinner from '../ui/Spinner';
import LocationSearch from '../maps/LocationSearch';
import { FiX, FiCheck, FiMapPin, FiCalendar, FiClock, FiFileText } from 'react-icons/fi';

const BookingModal = ({ provider, isOpen, onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  
  // Estimate State
  const [estimate, setEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAddress('');
      setLocation(null);
      setDate('');
      setTime('');
      setNotes('');
      setEstimate(null);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !provider) return null;

  const handleLocationSelect = (loc) => {
    setLocation(loc);
    setAddress(loc.address);
  };

  const handleGetEstimate = async () => {
    if (!location || !date || !time) {
      setError('Please provide location, date, and time.');
      return;
    }
    setError('');
    setEstimating(true);
    
    try {
      const res = await api.post('/bookings/estimate', {
        serviceId: provider.category._id,
        userLocation: { lat: location.lat, lng: location.lng },
        providerLocation: { 
          lat: provider.currentLocation?.coordinates[1] || 12.9716, 
          lng: provider.currentLocation?.coordinates[0] || 77.5946 
        }
      });
      
      if (res.data.success) {
        setEstimate(res.data.data);
        setStep(2);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get estimate');
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmitBooking = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Create date format expected by backend (Schedule obj)
      const scheduleDate = new Date(date);
      // Basic time slot formatting
      const [hours, minutes] = time.split(':');
      const start = new Date(date);
      start.setHours(parseInt(hours), parseInt(minutes));
      
      const end = new Date(start);
      // Add estimated duration or default 1 hour
      end.setMinutes(end.getMinutes() + (estimate?.duration?.value || 60));
      
      const timeStringStart = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const timeStringEnd = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const payload = {
        serviceId: provider.category._id,
        providerId: provider._id,
        location: {
          address: address,
          coordinates: [location.lng, location.lat],
          landmark: ''
        },
        schedule: {
          date: scheduleDate.toISOString(),
          timeSlot: {
            start: timeStringStart,
            end: timeStringEnd
          }
        },
        notes: notes,
        paymentMethod: 'cash'
      };

      const res = await api.post('/bookings', payload);
      if (res.data.success) {
        onClose();
        // Redirect to user dashboard where the new booking will be visible
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking');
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
        backgroundColor: 'var(--color-surface)', width: '100%', maxWidth: '500px',
        borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{ 
          padding: '1.5rem', borderBottom: '1px solid var(--color-border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Book Service</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              {provider.category?.title} with {provider.name}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>
            <FiX />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
          {error && <div style={{ color: 'var(--color-danger)', backgroundColor: '#fee2e2', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
          
          {step === 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <FiMapPin /> Service Address
                </label>
                <LocationSearch onLocationSelect={handleLocationSelect} placeholder="Enter service location" />
                {address && <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiCheck /> Location confirmed</div>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <FiCalendar /> Date
                  </label>
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <FiClock /> Time
                  </label>
                  <input 
                    type="time" 
                    value={time} 
                    onChange={(e) => setTime(e.target.value)} 
                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <FiFileText /> Special Notes
                </label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any details the provider should know?"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', resize: 'vertical', minHeight: '80px', fontFamily: 'inherit' }}
                />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem', borderBottom: '1px solid #d1d5db', paddingBottom: '0.5rem' }}>Price Estimate</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>Base Price</span>
                  <span style={{ fontWeight: '500' }}>₹{estimate?.pricing?.baseAmount?.toFixed(2)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>Distance Fare ({estimate?.distance?.text})</span>
                  <span style={{ fontWeight: '500' }}>₹{estimate?.pricing?.distanceFare?.toFixed(2)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 'bold', borderTop: '1px solid #d1d5db', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                  <span>Total Amount</span>
                  <span>₹{estimate?.pricing?.totalAmount?.toFixed(2)}</span>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                <FiCalendar style={{ marginTop: '0.25rem' }} />
                <span>{new Date(date).toLocaleDateString()} at {time}</span>
                
                <FiMapPin style={{ marginTop: '0.25rem' }} />
                <span>{address}</span>
              </div>
              
              <div style={{ padding: '0.75rem', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                Payment will be collected directly in <strong>cash</strong> upon completion.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ 
          padding: '1.5rem', borderTop: '1px solid var(--color-border)',
          display: 'flex', justifyContent: 'flex-end', gap: '1rem'
        }}>
          {step === 1 ? (
            <>
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button variant="primary" onClick={handleGetEstimate} disabled={estimating || !location || !date || !time}>
                {estimating ? <Spinner size="20px" color="white" /> : 'Get Estimate'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button variant="primary" onClick={handleSubmitBooking} disabled={loading}>
                {loading ? <Spinner size="20px" color="white" /> : 'Confirm Booking'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
