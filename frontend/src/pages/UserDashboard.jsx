import React, { useState, useEffect } from 'react';
import api from '../services/api';
import useSocket from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import BookingTimeline from '../components/booking/BookingTimeline';
import { FiCalendar, FiMapPin, FiClock } from 'react-icons/fi';

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();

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

  const handleViewDetails = async (id) => {
    setDetailsLoading(true);
    try {
      const res = await api.get(`/bookings/${id}`);
      if (res.data.success) {
        setSelectedBooking(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch booking details', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-8)' }}>My Bookings</h1>

      {loading ? (
        <Spinner size="48px" />
      ) : bookings.length === 0 ? (
        <EmptyState message="You have no bookings yet." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          {bookings.map(booking => (
            <Card key={booking.id} onClick={() => handleViewDetails(booking.id)}>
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
          ))}
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '1rem'
        }} onClick={() => setSelectedBooking(null)}>
          <div style={{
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
            
            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedBooking(null)} style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
