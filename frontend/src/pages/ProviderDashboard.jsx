import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import useSocket from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Skeleton from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import OTPModal from '../components/booking/OTPModal';
import ProviderProfileForm from '../components/profile/ProviderProfileForm';
import EarningsDashboard from '../components/profile/EarningsDashboard';
import ProviderReviewsView from '../components/reviews/ProviderReviewsView';
import { useAuth } from '../context/AuthContext';
import { FiCalendar, FiMapPin, FiClock, FiPhone, FiList, FiDollarSign, FiUser, FiStar } from 'react-icons/fi';
import { staggerContainer, staggerItem } from '../animations/stagger';

const ProviderDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // stores booking ID
  const [activeTab, setActiveTab] = useState('bookings');
  const socket = useSocket();
  const { user, userType } = useAuth();

  // OTP Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleNewBooking = () => fetchBookings();
    const handleCancel = () => fetchBookings();

    socket.on('new-booking', handleNewBooking);
    socket.on('booking-cancelled', handleCancel);

    return () => {
      socket.off('new-booking', handleNewBooking);
      socket.off('booking-cancelled', handleCancel);
    };
  }, [socket]);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/providers/my/bookings');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch provider bookings', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action, confirmMsg = null) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    
    setActionLoading(id);
    try {
      if (action === 'accept') await api.put(`/bookings/${id}/confirm`);
      if (action === 'reject') await api.put(`/bookings/${id}/cancel`, { reason: 'Provider rejected' });
      if (action === 'complete') await api.put(`/bookings/${id}/complete`);
      
      // Refresh list
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} booking`);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <Badge variant="warning">New Request</Badge>;
      case 'confirmed': return <Badge variant="primary">Accepted</Badge>;
      case 'in_progress': return <Badge variant="success">In Progress</Badge>;
      case 'completed': return <Badge variant="gray">Completed</Badge>;
      case 'cancelled': return <Badge variant="danger">Cancelled</Badge>;
      default: return <Badge variant="gray">{status}</Badge>;
    }
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)', paddingBottom: 'var(--spacing-12)' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>Provider Dashboard</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--spacing-8)', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <button
          onClick={() => setActiveTab('bookings')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'bookings' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'bookings' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'bookings' ? 'bold' : 'normal',
            display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem'
          }}
        >
          <FiList /> Bookings
        </button>
        <button
          onClick={() => setActiveTab('earnings')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'earnings' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'earnings' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'earnings' ? 'bold' : 'normal',
            display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem'
          }}
        >
          <FiDollarSign /> Earnings
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'profile' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'profile' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'profile' ? 'bold' : 'normal',
            display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem'
          }}
        >
          <FiUser /> Profile & Availability
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: activeTab === 'reviews' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'reviews' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: activeTab === 'reviews' ? 'bold' : 'normal',
            display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem'
          }}
        >
          <FiStar /> My Reviews
        </button>
      </div>

      {activeTab === 'earnings' && <EarningsDashboard />}

      {activeTab === 'profile' && (
        <ProviderProfileForm user={user} onUpdate={(updatedUser) => window.location.reload()} />
      )}

      {activeTab === 'reviews' && (
        <ProviderReviewsView provider={user} currentUser={{ ...user, role: userType }} />
      )}

      {activeTab === 'bookings' && (
        <>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[1, 2, 3].map(i => <Skeleton key={i} height="200px" />)}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState message="You have no bookings yet." />
          ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
          {bookings.map(booking => (
            <motion.div variants={staggerItem} key={booking._id}>
              <Card>
              <div style={{ padding: 'var(--spacing-6)' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{booking.service?.title}</h3>
                      {getStatusBadge(booking.status)}
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                      ₹{booking.pricing?.totalAmount?.toFixed(2)}
                    </div>
                  </div>
                  
                  <div style={{ textAlign: 'right', fontSize: '0.875rem' }}>
                    <div style={{ color: 'var(--color-text-muted)' }}>Booking ID: {booking._id.slice(-6).toUpperCase()}</div>
                    <div style={{ color: 'var(--color-text-muted)' }}>Created: {new Date(booking.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid md:grid-cols-2" style={{ gap: '1rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                  <div>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Customer Details</p>
                    <p style={{ fontWeight: '500' }}>{booking.user?.name}</p>
                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiPhone /> {booking.user?.phone}</p>
                  </div>
                  
                  <div>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Schedule & Location</p>
                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiCalendar /> {new Date(booking.schedule.date).toLocaleDateString()}</p>
                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiClock /> {booking.schedule.timeSlot.start} - {booking.schedule.timeSlot.end}</p>
                    <p style={{ display: 'flex', alignItems: 'flex-start', gap: '0.25rem', marginTop: '0.25rem' }}><FiMapPin style={{ marginTop: '0.125rem', flexShrink: 0 }} /> {booking.location?.address}</p>
                  </div>
                </div>

                {/* Notes */}
                {booking.notes && (
                  <div style={{ backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                    <strong>Customer Notes:</strong> {booking.notes}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                  {actionLoading === booking._id ? (
                    <Spinner size="24px" />
                  ) : (
                    <>
                      {booking.status === 'pending' && (
                        <>
                          <Button variant="outline" onClick={() => handleAction(booking._id, 'reject', 'Are you sure you want to reject this booking?')}>Decline</Button>
                          <Button variant="primary" onClick={() => handleAction(booking._id, 'accept')}>Accept Booking</Button>
                        </>
                      )}
                      
                      {booking.status === 'confirmed' && (
                        <Button variant="primary" onClick={() => {
                          setSelectedBookingId(booking._id);
                          setOtpModalOpen(true);
                        }}>Start Service (Enter OTP)</Button>
                      )}
                      
                      {booking.status === 'in_progress' && (
                        <Button variant="success" style={{ backgroundColor: 'var(--color-success)', color: 'white' }} onClick={() => handleAction(booking._id, 'complete', 'Mark this job as completed and payment collected?')}>
                          Complete Job
                        </Button>
                      )}
                    </>
                  )}
                </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
          )}
        </>
      )}

      {/* OTP Modal */}
      <OTPModal 
        isOpen={otpModalOpen} 
        bookingId={selectedBookingId} 
        onClose={() => setOtpModalOpen(false)}
        onSuccess={() => fetchBookings()} 
      />
    </div>
  );
};

export default ProviderDashboard;
