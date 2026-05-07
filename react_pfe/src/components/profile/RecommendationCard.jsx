import React from 'react';
import { motion } from 'framer-motion';
import './ProfileBlocks.css';

const RecommendationCard = ({ title, description, action }) => (
  <motion.div
    className="recommendation-card profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, ease: 'easeOut' }}
  >
    <div className="recommendation-card__title">{title}</div>
    <div className="recommendation-card__meta">{description}</div>
    {action && (
      <button type="button" className="button-pill" onClick={action.onClick}>
        {action.label}
      </button>
    )}
  </motion.div>
);

export default RecommendationCard;
