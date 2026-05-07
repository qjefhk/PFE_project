import React from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import './ProfileBlocks.css';

const PublicationsCard = ({ publications = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, ease: 'easeOut' }}
  >
    <div className="profile-card__title">Publications récentes</div>
    {publications.length === 0 ? (
      <div className="empty-state">
        <FileText size={44} />
        <div className="empty-state__title">Aucune publication</div>
        <p className="empty-state__description">Commencez à partager vos résultats de recherche pour activer votre profil scientifique.</p>
      </div>
    ) : (
      publications.map((publication) => (
        <div key={publication.id || publication.title} className="publication-item">
          <div className="publication-item__title">{publication.title}</div>
          <div className="publication-item__meta">
            {publication.year && <span>{publication.year}</span>}
            {publication.journal && <span> • {publication.journal}</span>}
            {publication.citations !== undefined && <span> • {publication.citations} citations</span>}
          </div>
          {publication.authors && <div className="publication-item__meta">{publication.authors}</div>}
        </div>
      ))
    )}
  </motion.div>
);

export default PublicationsCard;
