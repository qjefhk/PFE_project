import React from 'react';
import { motion } from 'framer-motion';
import './ProfileBlocks.css';

const ProgressCard = ({ title, progress = 0, label, color = '#818cf8' }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, ease: 'easeOut' }}
  >
    <div className="profile-card__title">{title}</div>
    <div className="skill-progress">
      <div className="skill-bar">
        <div className="skill-fill" style={{ width: `${Math.min(100, progress)}%`, background: color }} />
      </div>
      <div className="profile-chip">{label || `${progress}%`}</div>
    </div>
  </motion.div>
);

export default ProgressCard;
