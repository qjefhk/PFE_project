import React from 'react';
import { GraduationCap, FileText, Briefcase, Sparkles, ChevronRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

import './StudentHome.css';

const StudentHome = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="dashboard-container">

      <main className="content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="welcome-card"
        >
          <div className="welcome-text">
            <h2>Bienvenue, Futur Leader</h2>
            <p>Construisez votre parcours académique et professionnel dès aujourd'hui.</p>
          </div>
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="welcome-icon"
          >
            <Sparkles size={120} style={{ opacity: 0.1, position: 'absolute', right: '5%', top: '10%' }} />
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="stats-grid"
        >
          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon universities">
              <GraduationCap size={24} />
            </div>
            <div>
              <h3>42</h3>
              <p>Universités</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon templates">
              <FileText size={24} />
            </div>
            <div>
              <h3>15</h3>
              <p>Modèles CV</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon jobs">
              <Briefcase size={24} />
            </div>
            <div>
              <h3>128+</h3>
              <p>Opportunités</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="action-cards"
        >
          <motion.div variants={itemVariants} className="action-card glass-hover">
            <GraduationCap size={48} />
            <h3>Universités</h3>
            <p>Explorez les meilleurs programmes pour votre avenir.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/etudiant/universities')}>
              Parcourir <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover">
            <FileText size={48} />
            <h3>Modèles de CV</h3>
            <p>Créez un CV qui se démarque auprès des recruteurs.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/etudiant/cv-templates')}>
              Commencer <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover disabled">
            <Briefcase size={48} />
            <h3>Offres d'emploi</h3>
            <p>Accès exclusif aux diplômés de notre réseau.</p>
            <button className="btn-premium secondary full-width" disabled>
              Licence Requise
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
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Éclairer les chemins vers le succès.</p>
      </footer>
    </div>
  );
};

export default StudentHome;