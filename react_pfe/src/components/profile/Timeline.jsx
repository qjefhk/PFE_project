import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import './ProfileBlocks.css';

const Timeline = ({ events = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    <div className="profile-card__title">Timeline</div>
    <div className="activity-feed">
      {events.length === 0 ? (
        <div className="empty-state">
          <CalendarDays size={44} />
          <div className="empty-state__title">Timeline vide</div>
          <p className="empty-state__description">Ajoutez vos repères de carrière et vos projets clés.</p>
        </div>
      ) : (
        events.map((event) => (
          <div key={`${event.year}-${event.title}`} className="timeline-item">
            <div className="timeline-item__title">{event.year} — {event.title}</div>
            <div className="timeline-item__meta">{event.description}</div>
          </div>
        ))
      )}
    </div>
  </motion.div>
);

export default Timeline;
