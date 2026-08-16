import React, { useState } from 'react';
import { FiStar } from 'react-icons/fi';
import Button from '../ui/Button';
import api from '../../services/api';

const ReviewForm = ({ bookingId, existingReview, onSuccess, onCancel }) => {
  const [rating, setRating] = useState(existingReview?.rating?.overall || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please provide a rating (1-5 stars).');
      return;
    }
    if (!comment.trim()) {
      setError('Please provide a comment.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        rating: { overall: rating },
        comment
      };

      if (existingReview) {
        await api.put(`/reviews/${existingReview._id}`, payload);
      } else {
        await api.post('/reviews', { ...payload, bookingId });
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {error && (
        <div style={{ padding: '0.75rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Rating</label>
        <div style={{ display: 'flex', gap: '0.25rem', color: 'var(--color-warning)' }}>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
            >
              <FiStar 
                size={28} 
                fill={(hoverRating || rating) >= star ? 'currentColor' : 'none'} 
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="comment" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Your Review</label>
        <textarea
          id="comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share details of your experience..."
          style={{ 
            width: '100%', 
            padding: '0.75rem', 
            borderRadius: 'var(--radius-md)', 
            border: '1px solid var(--color-border)',
            fontFamily: 'inherit',
            resize: 'vertical'
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Submitting...' : (existingReview ? 'Update Review' : 'Submit Review')}
        </Button>
      </div>
    </form>
  );
};

export default ReviewForm;
