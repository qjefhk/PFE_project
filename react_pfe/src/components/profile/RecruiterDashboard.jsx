import React from 'react';
import { motion } from 'framer-motion';
import StatsCard from './StatsCard';
import ApplicationsCard from './ApplicationsCard';
import ActivityFeed from './ActivityFeed';
import './ProfileBlocks.css';

const RecruiterDashboard = ({ overview = [], applications = [], activity = [] }) => (
  <div className="profile-grid cols-2">
    <motion.section
      className="profile-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h3 className="profile-card__title">Vue d'ensemble RH</h3>
      <div className="analytics-grid">
        {overview.map((metric) => (
          <StatsCard
            key={metric.label}
            title={metric.label}
            value={metric.value}
            subtitle={metric.subtitle}
          />
        ))}
      </div>
    </motion.section>

    <div className="profile-grid" style={{ gap: '1rem' }}>
      <ApplicationsCard applications={applications} />
      <ActivityFeed activity={activity} />
    </div>
  </div>
);

export default RecruiterDashboard;
