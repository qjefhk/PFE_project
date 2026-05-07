import React from 'react';
import StatsCard from './StatsCard';
import './ProfileBlocks.css';

const AnalyticsCards = ({ metrics = [] }) => (
  <div className="analytics-grid">
    {metrics.map((metric) => (
      <StatsCard
        key={metric.label}
        title={metric.label}
        value={metric.value}
        subtitle={metric.subtitle}
      />
    ))}
  </div>
);

export default AnalyticsCards;
