import React from 'react';
import { motion } from 'framer-motion';
import './ProfileBlocks.css';

const StatsCard = ({ title, value, subtitle, icon, trend }) => (
  <motion.div
    className="profile-card stats-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    <div className="profile-card__title">{title}</div>
    <div className="stats-card__value">{value}</div>
    {subtitle && <div className="stats-card__label">{subtitle}</div>}
    {trend && <div className="stats-card__label">{trend}</div>}
    {icon && <div className="profile-chip">{icon}</div>}
  </motion.div>
);

export default StatsCard;
