import React from 'react';
import { motion } from 'framer-motion';
import './ProfileBlocks.css';

const EmptyState = ({ icon, title = 'Aucune donnée', description, action }) => (
  <motion.div
    className="empty-state profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, ease: 'easeOut' }}
  >
    {icon}
    <div className="empty-state__title">{title}</div>
    {description && <p className="empty-state__description">{description}</p>}
    {action && (
      <button type="button" className="button-pill" onClick={action.onClick}>
        {action.label}
      </button>
    )}
  </motion.div>
);

export default EmptyState;
