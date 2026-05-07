import React from 'react';
import './ProfileBlocks.css';

const LoadingSkeleton = ({ rows = 4, compact = false }) => (
  <div className={`skeleton-grid ${compact ? 'compact' : ''}`}>
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="skeleton-block" style={{ height: compact ? '14px' : '20px' }} />
    ))}
  </div>
);

export default LoadingSkeleton;
