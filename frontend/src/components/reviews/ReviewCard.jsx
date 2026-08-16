import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiStar, FiThumbsUp, FiMessageCircle, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Button from '../ui/Button';
import api from '../../services/api';
import ReviewForm from './ReviewForm';

const ReviewCard = ({ review, currentUser, onReviewUpdated, onReviewDeleted }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState(review.reply?.text || '');
  const [loading, setLoading] = useState(false);

  const isReviewOwner = currentUser && currentUser._id === (review.user._id || review.user);
  const isProvider = currentUser && currentUser._id === (review.provider._id || review.provider) && currentUser.role === 'provider';
  
  const hasHelpfulVote = currentUser && review.helpful?.users?.includes(currentUser._id);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      setLoading(true);
      await api.delete(`/reviews/${review._id}`);
      onReviewDeleted(review._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete review');
      setLoading(false);
    }
  };

  const handleHelpful = async () => {
    if (!currentUser) return alert('Please login to vote');
    try {
      const res = await api.put(`/reviews/${review._id}/helpful`);
      onReviewUpdated({
        ...review,
        helpful: {
          ...review.helpful,
          count: res.data.data.helpful,
          users: res.data.data.marked 
            ? [...(review.helpful?.users || []), currentUser._id]
            : (review.helpful?.users || []).filter(id => id !== currentUser._id)
        }
      });
    } catch (err) {
      console.error('Failed to mark helpful', err);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      setLoading(true);
      const res = await api.put(`/reviews/${review._id}/reply`, { text: replyText });
      onReviewUpdated(res.data.data);
      setIsReplying(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit reply');
    } finally {
      setLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div style={{ padding: 'var(--spacing-6)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <ReviewForm 
          existingReview={review} 
          onCancel={() => setIsEditing(false)} 
          onSuccess={() => {
            setIsEditing(false);
            onReviewUpdated(); // Ideally refetch or pass updated data
          }} 
        />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ padding: 'var(--spacing-6)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '48px', height: '48px', borderRadius: '50%', 
            backgroundColor: '#ddd', backgroundImage: `url(${review.user?.avatar || ''})`, 
            backgroundSize: 'cover'
          }} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{review.user?.name || 'Customer'}</div>
            <div style={{ display: 'flex', color: 'var(--color-warning)', marginTop: '0.25rem' }}>
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} fill={i < (review.rating?.overall || review.rating) ? 'currentColor' : 'none'} size={14} />
              ))}
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          {new Date(review.createdAt).toLocaleDateString()}
          
          {isReviewOwner && (
            <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
              <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}><FiEdit2 /></button>
              <button onClick={handleDelete} disabled={loading} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}><FiTrash2 /></button>
            </div>
          )}
        </div>
      </div>
      
      <p style={{ color: 'var(--color-text)', lineHeight: '1.6', marginBottom: 'var(--spacing-4)' }}>{review.comment}</p>
      
      <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
        <motion.button 
          whileTap={{ scale: 0.85 }}
          onClick={handleHelpful}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', 
            background: 'none', border: 'none', cursor: 'pointer',
            color: hasHelpfulVote ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: hasHelpfulVote ? 'bold' : 'normal',
            fontSize: '0.875rem'
          }}
        >
          <motion.div animate={hasHelpfulVote ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] } : {}} transition={{ duration: 0.3 }}>
            <FiThumbsUp fill={hasHelpfulVote ? 'currentColor' : 'none'} />
          </motion.div>
          Helpful ({review.helpful?.count || 0})
        </motion.button>
        
        {isProvider && !review.reply && (
          <button 
            onClick={() => setIsReplying(!isReplying)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}
          >
            <FiMessageCircle /> Reply
          </button>
        )}
      </div>

      <AnimatePresence>
        {isReplying && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleReplySubmit} style={{ marginTop: '1rem', backgroundColor: '#f9fafb', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <textarea
              rows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', resize: 'vertical', marginBottom: '0.5rem' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <Button type="button" variant="outline" onClick={() => setIsReplying(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={loading || !replyText.trim()}>Post Reply</Button>
            </div>
          </motion.form>
        )}

        {review.reply && !isReplying && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginTop: '1rem', backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: 'var(--radius-md)', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '-10px', left: '2rem', width: '0', height: '0', borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderBottom: '10px solid #f3f4f6' }}></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--color-primary)' }}>Provider Reply</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{new Date(review.reply.repliedAt).toLocaleDateString()}</div>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text)', lineHeight: '1.5' }}>{review.reply.text}</p>
            
            {isProvider && (
              <button 
                onClick={() => setIsReplying(true)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.5rem', cursor: 'pointer', padding: 0 }}
              >
                Edit Reply
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default memo(ReviewCard);
