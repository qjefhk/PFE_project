import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, User, Sparkles } from 'lucide-react';
import './ProfileBlocks.css';

const ProfileHeader = ({ avatarLabel, name, role, headline, location, company, stats, actions, children }) => {
  return (
    <motion.div
      className="profile-block glass profile-header"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="profile-header__avatar">{avatarLabel?.charAt(0) || 'U'}</div>
      <div className="profile-header__content">
        <div>
          <h2>{name}</h2>
          <p className="profile-chip">{role}</p>
          {headline && <p className="profile-chip">{headline}</p>}
          <div className="profile-header__meta">
            {location && (
              <span className="profile-chip">
                <MapPin size={14} /> {location}
              </span>
            )}
            {company && (
              <span className="profile-chip">
                <User size={14} /> {company}
              </span>
            )}
          </div>
        </div>
        {stats?.length > 0 && (
          <div className="profile-actions">
            {stats.map((item) => (
              <div key={item.label} className="stats-card glass-hover">
                <div className="stats-card__value">{item.value}</div>
                <div className="stats-card__label">{item.label}</div>
                {item.subLabel && <div className="profile-chip">{item.subLabel}</div>}
              </div>
            ))}
          </div>
        )}
        {children}
        {actions?.length > 0 && (
          <div className="profile-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className="button-pill"
                onClick={action.onClick}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ProfileHeader;
