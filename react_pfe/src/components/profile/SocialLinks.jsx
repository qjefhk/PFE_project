import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import './ProfileBlocks.css';

const SocialLinks = ({ links = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, ease: 'easeOut' }}
  >
    <div className="profile-card__title">Liens sociaux</div>
    <div className="profile-grid" style={{ gap: '0.75rem' }}>
      {links.length === 0 ? (
        <div className="empty-state">
          <ExternalLink size={44} />
          <div className="empty-state__title">Aucun lien ajouté</div>
          <p className="empty-state__description">Ajoutez GitHub, LinkedIn ou ResearchGate pour enrichir votre profil.</p>
        </div>
      ) : (
        links.map((link) => (
          <a
            className="button-pill"
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noreferrer"
          >
            {link.icon}
            {link.name}
          </a>
        ))
      )}
    </div>
  </motion.div>
);

export default SocialLinks;
