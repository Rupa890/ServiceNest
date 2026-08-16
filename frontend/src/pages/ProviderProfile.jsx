import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import MapPreview from '../components/maps/MapPreview';
import BookingModal from '../components/booking/BookingModal';
import ReviewCard from '../components/reviews/ReviewCard';
import { FiStar, FiMapPin, FiBriefcase, FiCheckCircle } from 'react-icons/fi';

const ProviderProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, userType } = useAuth();
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsMetadata, setReviewsMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [providerRes, reviewsRes] = await Promise.all([
          api.get(`/providers/${id}`),
          api.get(`/reviews/provider/${id}`).catch(() => ({ data: { data: [] } }))
        ]);
        
        if (providerRes.data.success) {
          setProvider(providerRes.data.data);
        }
        if (reviewsRes?.data?.success) {
          setReviews(reviewsRes.data.data);
          setReviewsMetadata({
            total: reviewsRes.data.total,
            ratingDistribution: reviewsRes.data.ratingDistribution
          });
        }
      } catch (err) {
        console.error('Failed to fetch provider profile', err);
        setError('Failed to load profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [id]);

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { returnTo: `/providers/${id}` } });
      return;
    }
    if (userType === 'provider') {
      alert('Providers cannot book services. Please login as a user.');
      return;
    }
    setBookingModalOpen(true);
  };

  if (loading) return <div className="container" style={{ paddingTop: '4rem' }}><Spinner size="48px" /></div>;
  if (error || !provider) return <div className="container" style={{ paddingTop: '4rem', color: 'red' }}>{error || 'Provider not found'}</div>;

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-8)', paddingBottom: 'var(--spacing-12)' }}>
      {/* Header Section */}
      <div style={{ display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' }, gap: 'var(--spacing-8)', marginBottom: 'var(--spacing-8)' }}>
        
        <div style={{ flex: '1' }}>
          <div style={{ display: 'flex', gap: 'var(--spacing-6)', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
            <div style={{ 
              width: '120px', height: '120px', borderRadius: '50%', 
              backgroundColor: '#ddd', backgroundImage: `url(${provider.avatar || ''})`, 
              backgroundSize: 'cover', flexShrink: 0, boxShadow: 'var(--shadow-md)'
            }} />
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{provider.name}</h1>
              <p style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                {provider.category?.title || 'Professional'}
              </p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-warning)' }}>
                  <FiStar fill="currentColor" size={20} />
                  <span style={{ color: 'var(--color-text)', fontWeight: 'bold', fontSize: '1.125rem' }}>
                    {provider.rating?.average?.toFixed(1) || 'New'}
                  </span>
                  <span style={{ color: 'var(--color-text-muted)' }}>
                    ({provider.rating?.count || 0} reviews)
                  </span>
                </div>
                
                <Badge variant={provider.status === 'approved' ? 'success' : 'warning'}>
                  {provider.status === 'approved' ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiCheckCircle /> Verified Provider</span>
                  ) : 'Pending Verification'}
                </Badge>
                
                <Badge variant={provider.availability?.isAvailable ? 'primary' : 'gray'}>
                  {provider.availability?.isAvailable ? 'Available Now' : 'Currently Busy'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2" style={{ gap: 'var(--spacing-6)', marginBottom: 'var(--spacing-8)' }}>
            <div style={{ padding: 'var(--spacing-4)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                <FiBriefcase /> Experience
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{provider.experience} Years</div>
            </div>
            
            <div style={{ padding: 'var(--spacing-4)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                <FiCheckCircle /> Completed Jobs
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{provider.completedJobs || 0} Jobs</div>
            </div>
          </div>
          
          <Button 
            variant="primary" 
            style={{ width: '100%', padding: '1rem', fontSize: '1.125rem' }} 
            onClick={handleBookNow}
          >
            Book Now
          </Button>
        </div>

        {/* Sidebar (Maps & Details) */}
        <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
          <div style={{ padding: 'var(--spacing-6)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontWeight: 'bold', fontSize: '1.25rem', marginBottom: 'var(--spacing-4)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiMapPin /> Service Area
            </h3>
            
            <MapPreview 
              lat={provider.currentLocation?.coordinates?.[1]} 
              lng={provider.currentLocation?.coordinates?.[0]} 
            />
            
            <p style={{ marginTop: 'var(--spacing-4)', color: 'var(--color-text-muted)' }}>
              Works within <strong>{provider.serviceArea?.radius || 10}km</strong> of this location.
            </p>
          </div>
        </div>
      </div>

      {/* Trust & Reviews Section */}
      <div style={{ marginTop: 'var(--spacing-12)' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: 'var(--spacing-6)' }}>Customer Reviews</h2>
        
        {reviewsMetadata?.ratingDistribution && reviewsMetadata.total > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginBottom: 'var(--spacing-8)', padding: 'var(--spacing-6)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: '150px' }}>
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-text)' }}>
                {provider.rating?.average?.toFixed(1) || '0.0'}
              </div>
              <div style={{ display: 'flex', color: 'var(--color-warning)', marginBottom: '0.5rem' }}>
                {[...Array(5)].map((_, i) => (
                  <FiStar key={i} fill={i < Math.round(provider.rating?.average || 0) ? 'currentColor' : 'none'} size={24} />
                ))}
              </div>
              <div style={{ color: 'var(--color-text-muted)' }}>{reviewsMetadata.total} Reviews</div>
            </div>
            
            <div style={{ flex: 1, minWidth: '250px' }}>
              {[5, 4, 3, 2, 1].map(star => {
                const count = reviewsMetadata.ratingDistribution?.find(r => r._id === star)?.count || 0;
                const percentage = reviewsMetadata.total ? (count / reviewsMetadata.total) * 100 : 0;
                return (
                  <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div style={{ width: '40px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      {star} <FiStar fill="var(--color-warning)" color="var(--color-warning)" size={14} />
                    </div>
                    <div style={{ flex: 1, height: '8px', backgroundColor: 'var(--color-border)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', backgroundColor: 'var(--color-warning)', width: `${percentage}%` }} />
                    </div>
                    <div style={{ width: '30px', textAlign: 'right', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{count}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {reviews.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>No reviews yet for this professional.</p>
        ) : (
          <div className="grid grid-cols-1" style={{ gap: 'var(--spacing-4)' }}>
            {reviews.map(review => (
              <ReviewCard 
                key={review._id} 
                review={review} 
                currentUser={isAuthenticated ? { _id: userType === 'provider' ? provider._id : undefined, role: userType } : null} 
                onReviewUpdated={(updatedReview) => setReviews(reviews.map(r => r._id === updatedReview._id ? updatedReview : r))}
                onReviewDeleted={(deletedId) => {
                  setReviews(reviews.filter(r => r._id !== deletedId));
                  setReviewsMetadata(prev => ({ ...prev, total: prev.total - 1 }));
                }}
              />
            ))}
          </div>
        )}
      </div>

      <BookingModal 
        provider={provider} 
        isOpen={bookingModalOpen} 
        onClose={() => setBookingModalOpen(false)} 
      />
    </div>
  );
};

export default ProviderProfile;
