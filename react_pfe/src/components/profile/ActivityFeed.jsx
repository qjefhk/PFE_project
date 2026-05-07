import React from 'react';
import { motion } from 'framer-motion';
import { Clock3 } from 'lucide-react';
import './ProfileBlocks.css';

const ActivityFeed = ({ activity = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    <div className="profile-card__title">Flux d'activité</div>
    <div className="activity-feed">
      {activity.length === 0 ? (
        <div className="empty-state">
          <Clock3 size={44} />
          <div className="empty-state__title">Aucune activité récente</div>
          <p className="empty-state__description">Vos actions et mises à jour apparaîtront ici.</p>
        </div>
      ) : (
        activity.map((item) => (
          <div key={item.id || item.title} className="activity-item">
            <div className="activity-item__title">{item.title}</div>
            <div className="activity-item__meta">{item.description}</div>
            {item.time && <div className="activity-item__meta">{item.time}</div>}
          </div>
        ))
      )}
    </div>
  </motion.div>
);

export default ActivityFeed;
