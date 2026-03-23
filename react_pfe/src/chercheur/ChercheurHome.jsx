import React, { useState } from 'react';
import { Microscope, FileText, Users, BookOpen, Send, User, Sparkles, LogOut, Menu, X, ArrowRight, ChevronRight, Lightbulb } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion';
import './ChercheurHome.css';

const ChercheurHome = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="dashboard-container">
      <main className="content">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="welcome-card">
          <h2>Espace Chercheur</h2>
          <p>Contribuez à l'avancement de la science et collaborez avec des experts.</p>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="stats-grid">
          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon offers">
              <FileText size={24} />
            </div>
            <div>
              <h3>45</h3>
              <p>Offres Actives</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon applications">
              <Send size={24} />
            </div>
            <div>
              <h3>8</h3>
              <p>Candidatures</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon templates">
              <BookOpen size={24} />
            </div>
            <div>
              <h3>23</h3>
              <p>Publications</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="action-cards">
          <motion.div variants={itemVariants} className="action-card glass-hover">
            <FileText size={48} />
            <h3>Offres de Recherche</h3>
            <p>Trouvez des projets de thèse ou de postdoc innovants.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/chercheur/offers')}>
              Explorer <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover">
            <Send size={48} />
            <h3>Mes Candidatures</h3>
            <p>Gérez vos soumissions et suivez votre progression.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/chercheur/candidatures')}>
              Consulter <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover">
            <BookOpen size={48} />
            <h3>Ressources CV</h3>
            <p>Optimisez votre profil académique avec nos outils.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/chercheur/cv-templates')}>
              Accéder <ChevronRight size={18} />
            </button>
          </motion.div>
        </motion.div>
      </main>

      <footer>
        <div className="footer-logo">
          <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '12px', height: '12px' }}>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#3b82f6' }}>AcademiaConnect</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Accélérer la découverte scientifique.</p>
      </footer>
    </div>
  );
};

export default ChercheurHome;