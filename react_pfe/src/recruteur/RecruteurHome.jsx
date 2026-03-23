import React from 'react';
import { Briefcase, Users, PlusCircle, Send, User, Sparkles, LogOut, Menu, X, LayoutDashboard, ClipboardList, ChevronRight, Lightbulb } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import './RecruteurHome.css';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

const RecruteurHome = () => {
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
          <h2>Espace Recrutement</h2>
          <p>Identifiez les meilleurs talents et gérez vos partenariats stratégiques.</p>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="stats-grid">
          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon offers">
              <Briefcase size={24} />
            </div>
            <div>
              <h3>12</h3>
              <p>Offres Actives</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon candidates">
              <Users size={24} />
            </div>
            <div>
              <h3>154</h3>
              <p>Candidats Reçus</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="stat-card glass-hover">
            <div className="stat-icon sent">
              <Send size={24} />
            </div>
            <div>
              <h3>8</h3>
              <p>Entretiens</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="action-cards">
          <motion.div variants={itemVariants} className="action-card glass-hover">
            <PlusCircle size={48} />
            <h3>Publier une Offre</h3>
            <p>Créez de nouvelles opportunités de recherche ou de stage.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/recruteur/post-offer')}>
              Créer <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover">
            <ClipboardList size={48} />
            <h3>Gérer mes Offres</h3>
            <p>Suivez l'état de vos publications et modifiez vos annonces.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/recruteur/my-offers')}>
              Consulter <ChevronRight size={18} />
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="action-card glass-hover">
            <Users size={48} />
            <h3>Candidats</h3>
            <p>Analysez les profils et téléchargez les CV des postulants.</p>
            <button className="btn-premium primary full-width" onClick={() => navigate('/recruteur/candidates')}>
              Voir Tout <ChevronRight size={18} />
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
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Connecter l'excellence à l'opportunité.</p>
      </footer>
    </div>
  );
};

export default RecruteurHome;