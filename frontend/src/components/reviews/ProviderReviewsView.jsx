import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../ui/Spinner';
import ReviewCard from './ReviewCard';

const ProviderReviewsView = ({ provider, currentUser }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!provider) return;
    const fetchReviews = async () => {
      try {
        const res = await api.get(`/reviews/provider/${provider._id}`);
        if (res.data.success) {
          setReviews(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch provider reviews', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [provider]);

  if (loading) return <Spinner size="48px" />;

  if (reviews.length === 0) {
    return <div style={{ color: 'var(--color-text-muted)' }}>You have no reviews yet.</div>;
  }

  return (
    <div className="grid grid-cols-1" style={{ gap: 'var(--spacing-4)' }}>
      {reviews.map(review => (
        <ReviewCard 
          key={review._id} 
          review={review} 
          currentUser={currentUser} 
          onReviewUpdated={(updatedReview) => setReviews(reviews.map(r => r._id === updatedReview._id ? updatedReview : r))}
          onReviewDeleted={(deletedId) => setReviews(reviews.filter(r => r._id !== deletedId))}
        />
      ))}
    </div>
  );
};

export default ProviderReviewsView;
