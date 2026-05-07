import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList } from 'lucide-react';
import './ProfileBlocks.css';

const ApplicationsCard = ({ applications = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, ease: 'easeOut' }}
  >
    <div className="profile-card__title">Suivi des candidatures</div>
    {applications.length === 0 ? (
      <div className="empty-state">
        <ClipboardList size={44} />
        <div className="empty-state__title">Aucune candidature</div>
        <p className="empty-state__description">Postulez à des offres ou importez des candidatures pour démarrer votre tableau de bord de suivi.</p>
      </div>
    ) : (
      applications.map((application) => (
        <div key={application.id || application.title} className="application-item">
          <div className="application-item__title">{application.title}</div>
          <div className="application-item__meta">
            {application.company && <span>{application.company}</span>}
            {application.status && <span> • {application.status}</span>}
            {application.stage && <span> • {application.stage}</span>}
          </div>
          {application.date && <div className="application-item__meta">{application.date}</div>}
        </div>
      ))
    )}
  </motion.div>
);

export default ApplicationsCard;
