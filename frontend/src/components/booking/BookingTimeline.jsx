import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCheckCircle, FiPlay, FiStar, FiXCircle } from 'react-icons/fi';

const BookingTimeline = ({ status }) => {
  const steps = [
    { id: 'pending', label: 'Pending', icon: FiClock },
    { id: 'confirmed', label: 'Accepted', icon: FiCheckCircle },
    { id: 'in_progress', label: 'In Progress', icon: FiPlay },
    { id: 'completed', label: 'Completed', icon: FiStar }
  ];

  if (status === 'cancelled') {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <FiXCircle />
        <strong>Booking Cancelled</strong>
      </div>
    );
  }

  const currentStepIndex = steps.findIndex(s => s.id === status);
  // Default to 0 if unknown
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', margin: '2rem 0' }}>
      {/* Background Line */}
      <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '2px', backgroundColor: 'var(--color-border)', zIndex: 0, transform: 'translateY(-50%)' }} />
      
      {/* Active Line */}
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        style={{ 
          position: 'absolute', top: '50%', left: '0', 
          height: '3px', backgroundColor: 'var(--color-primary)', zIndex: 0, transform: 'translateY(-50%)',
          borderRadius: '2px'
        }} 
      />

      {steps.map((step, index) => {
        const isActive = index <= activeIndex;
        const isCurrent = index === activeIndex;
        const Icon = step.icon;
        
        return (
          <div key={step.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: '0.5rem' }}>
            <motion.div 
              initial={false}
              animate={{ 
                scale: isCurrent ? 1.1 : 1,
                boxShadow: isCurrent ? '0 0 0 4px rgba(79, 70, 229, 0.2)' : 'none'
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface)',
                border: `2px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
                color: isActive ? 'white' : 'var(--color-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
              <Icon size={20} />
            </motion.div>
            <div style={{ 
              fontSize: '0.75rem', fontWeight: isActive ? 'bold' : 'normal', 
              color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)',
              position: 'absolute', top: '48px', whiteSpace: 'nowrap'
            }}>
              {step.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default memo(BookingTimeline);
