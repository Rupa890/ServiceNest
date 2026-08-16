import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import useSocket from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Skeleton from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import BookingTimeline from '../components/booking/BookingTimeline';
import UserProfileForm from '../components/profile/UserProfileForm';
import ReviewForm from '../components/reviews/ReviewForm';
import { useAuth } from '../context/AuthContext';
import { FiCalendar, FiMapPin, FiClock, FiUser, FiList, FiStar } from 'react-icons/fi';
import { staggerContainer, staggerItem } from '../animations/stagger';
import { modalBackdrop, modalContent } from '../animations/modal';

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const socket = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleBookingUpdate = (updatedBooking) => {
      // Find and update the specific booking in the state
      setBookings(prev => prev.map(b => {
        if (b.id === updatedBooking._id || b._id === updatedBooking._id) {
          // Because backend `GET /api/bookings/user` returns a customized formatted array, 
          // and sockets emit the raw Booking doc, we should re-fetch or map manually. 
          // It's safer to just re-fetch for now to ensure consistency, 
          // or we can manually patch if we want to save a network request.
          // Let's re-fetch for perfection.
          fetchBookings();
        }
        return b;
      }));
    };

    socket.on('booking-confirmed', handleBookingUpdate);
    socket.on('service-started', handleBookingUpdate);
    socket.on('booking-completed', handleBookingUpdate);
    socket.on('booking-cancelled', handleBookingUpdate);

    return () => {
      socket.off('booking-confirmed', handleBookingUpdate);
      socket.off('service-started', handleBookingUpdate);
      socket.off('booking-completed', handleBookingUpdate);
      socket.off('booking-cancelled', handleBookingUpdate);
    };
  }, [socket]);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/user');
      if (res.data.success) {
        setBookings(res.data.bookings);
      }
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'primary';
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'gray';
    }
  };

  // We need the raw backend status for the timeline. The custom user endpoint mapped it to generic "upcoming", 
  // so we will fetch raw booking details if they click on it, or we can just show a simpler UI.
  // Actually, wait, `GET /api/bookings/user` maps pending/confirmed/in_progress to "upcoming".
  // This means the user dashboard doesn't have the exact status for the timeline unless we modify the backend.
  // BUT the instructions said "Do not modify backend business logic". 
  // We can fetch individual bookings via `GET /api/bookings/:id` to get the real status for the timeline!
  
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [review, setReview] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleViewDetails = async (id) => {
    setDetailsLoading(true);
    setReview(null);
    setShowReviewForm(false);
    try {
      const res = await api.get(`/bookings/${id}`);
      if (res.data.success) {
        setSelectedBooking(res.data.data);
        if (res.data.data.rating) {
          try {
            const reviewRes = await api.get(`/reviews/${res.data.data.rating}`);
            if (reviewRes.data.success) {
              setReview(reviewRes.data.data);
            }
          } catch (reviewErr) {
            console.error('Failed to fetch review details', reviewErr);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch booking details', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)', paddingBottom: 'var(--spacing-12)' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>User Dashboard</h1>
      
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--spacing-8)' }}>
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
          <FiList /> My Bookings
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
          <FiUser /> Profile Settings
        </button>
      </div>

      {activeTab === 'profile' && (
        <UserProfileForm user={user} onUpdate={(updatedUser) => {
          // Normally we'd update AuthContext user here, but we can just reload or let parent handle it if provided
          // We assume AuthContext might re-fetch or we reload for simplicity
          window.location.reload();
        }} />
      )}

      {activeTab === 'bookings' && (
        <>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[1, 2, 3].map(i => <Skeleton key={i} height="120px" />)}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState message="You have no bookings yet." />
          ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          {bookings.map(booking => (
            <motion.div variants={staggerItem} key={booking.id}>
              <Card onClick={() => handleViewDetails(booking.id)}>
                <div style={{ padding: 'var(--spacing-6)', display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' }, justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{booking.service}</h3>
                      <Badge variant={getStatusColor(booking.status)}>
                        {booking.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Provider: {booking.provider}</p>
                    
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiCalendar /> {booking.date}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiClock /> {booking.time}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>₹{booking.price?.toFixed(2)}</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
          )}
        </>
      )}

      {/* Booking Details Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <motion.div 
            initial="initial" animate="animate" exit="exit" variants={modalBackdrop}
            style={{
              position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 1000, padding: '1rem'
            }} onClick={() => setSelectedBooking(null)}>
            <motion.div 
              variants={modalContent}
              style={{
                backgroundColor: 'var(--color-surface)', width: '100%', maxWidth: '600px',
                borderRadius: 'var(--radius-lg)', padding: '2rem',
                boxShadow: 'var(--shadow-lg)'
              }} onClick={e => e.stopPropagation()}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>Booking Details</h2>
              
              <BookingTimeline status={selectedBooking.status} />
              
              <div style={{ marginTop: '3rem', backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
                <p><strong>Service:</strong> {selectedBooking.service?.title}</p>
                <p><strong>Provider:</strong> {selectedBooking.provider?.name}</p>
                <p><strong>Date:</strong> {new Date(selectedBooking.schedule.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {selectedBooking.schedule.timeSlot.start} - {selectedBooking.schedule.timeSlot.end}</p>
                <p><strong>Address:</strong> {selectedBooking.location?.address}</p>
                <p><strong>Total Price:</strong> ₹{selectedBooking.pricing?.totalAmount?.toFixed(2)}</p>
                
                {selectedBooking.status !== 'completed' && selectedBooking.status !== 'cancelled' && (
                  <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: 'var(--radius-md)' }}>
                    <strong>OTP for Provider:</strong> <span style={{ fontSize: '1.5rem', letterSpacing: '2px' }}>{selectedBooking.otp?.code}</span>
                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Share this with the provider when they arrive to start the service.</p>
                  </div>
                )}
              </div>

              {/* Review Section */}
              {selectedBooking.status === 'completed' && (
                <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FiStar /> Service Review
                  </h3>
                  
                  {showReviewForm ? (
                    <ReviewForm 
                      bookingId={selectedBooking._id} 
                      existingReview={review}
                      onCancel={() => setShowReviewForm(false)}
                      onSuccess={() => {
                        setShowReviewForm(false);
                        handleViewDetails(selectedBooking._id); // Refresh to get updated review
                      }}
                    />
                  ) : review ? (
                    <div>
                      <div style={{ display: 'flex', gap: '0.25rem', color: 'var(--color-warning)', marginBottom: '0.5rem' }}>
                        {[...Array(5)].map((_, i) => (
                          <FiStar key={i} fill={i < review.rating?.overall ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                      <p style={{ marginBottom: '1rem' }}>{review.comment}</p>
                      <button onClick={() => setShowReviewForm(true)} style={{ padding: '0.5rem 1rem', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                        Edit Review
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p style={{ marginBottom: '1rem', color: 'var(--color-text-muted)' }}>You haven't reviewed this service yet. Share your experience!</p>
                      <button onClick={() => setShowReviewForm(true)} style={{ padding: '0.5rem 1rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                        Write a Review
                      </button>
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setSelectedBooking(null)} style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer' }}>Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserDashboard;
