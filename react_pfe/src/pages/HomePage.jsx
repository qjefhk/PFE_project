import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Microscope, Briefcase, Sparkles, ArrowRight, Menu, X, ChevronRight } from 'lucide-react';
import './HomePage.css'; // We'll move the heavy CSS here for cleanliness

const HomePage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="landing-page">
      {/* Dynamic Background */}
      <div className="bg-animation">
        <motion.div
          animate={{ scale: [1, 1.2, 1], x: [0, 100, 0], y: [0, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="orb orb1"
        ></motion.div>
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], x: [0, -100, 0], y: [0, -50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="orb orb2"
        ></motion.div>
      </div>

      <nav className={`navbar glass ${scrolled ? 'scrolled' : ''}`}>
        <div className="container-full nav-content">
          <div className="logo flex-center" onClick={() => navigate('/')}>
            <div className="logo-icon-wrapper">
              <GraduationCap size={28} />
            </div>
            <span className="logo-text">Academia<span className="text-indigo">Connect</span></span>
          </div>

          <div className="nav-desktop">
            <button className="btn-premium secondary" onClick={() => navigate('/login')}>Se connecter</button>
            <button className="btn-premium primary" onClick={() => navigate('/login')}>
              Commencer <Sparkles size={16} />
            </button>
          </div>

          <button className="mobile-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="nav-mobile glass"
            >
              <button onClick={() => { navigate('/login'); setIsMenuOpen(false); }}>Se connecter</button>
              <button className="btn-premium primary" onClick={() => { navigate('/login'); setIsMenuOpen(false); }}>
                Commencer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="container-full">
        {/* Hero Section */}
        <section className="hero">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
            className="hero-content"
          >
            <motion.div variants={itemVariants} className="hero-badge">
              <Sparkles size={14} /> L'avenir est académique & connecté
            </motion.div>

            <motion.h1 variants={itemVariants}>
              Propulsez votre <span className="gradient-text">Carrière Scientifique</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="hero-description">
              Le hub ultime où Étudiants, Chercheurs et Recruteurs collaborent
              pour transformer la science en impact réel.
            </motion.p>

            <motion.div variants={itemVariants} className="hero-actions">
              <button className="btn-premium primary btn-lg" onClick={() => navigate('/login')}>
                Rejoindre maintenant <ArrowRight size={20} />
              </button>
              {/* <button className="btn-premium secondary btn-lg">
                Explorer
              </button> */}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="hero-visual"
          >
            <div className="visual-orb"></div>
            <div className="visual-grid">
              <div className="floating-card glass float" style={{ animationDelay: '0s' }}>
                <Microscope size={24} className="text-indigo" />
                <span>+500 Projets</span>
              </div>
              <div className="floating-card glass float" style={{ animationDelay: '1s' }}>
                <GraduationCap size={24} className="text-amber" />
                <span>+120 Univs</span>
              </div>
              <div className="floating-card glass float" style={{ animationDelay: '2s' }}>
                <Briefcase size={24} className="text-emerald" />
                <span>+200 Offres</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Roles Section */}
        <section className="roles-grid">
          {[
            {
              title: "Étudiants",
              icon: <GraduationCap size={40} />,
              desc: "Trouvez votre université idéale et lancez votre parcours.",
              color: "blue"
            },
            {
              title: "Chercheurs",
              icon: <Microscope size={40} />,
              desc: "Accédez à des financements et collaborez mondialement.",
              color: "indigo"
            },
            {
              title: "Recruteurs",
              icon: <Briefcase size={40} />,
              desc: "Identifiez les meilleurs talents académiques pour vos projets.",
              color: "emerald"
            }
          ].map((role, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -10 }}
              className={`role-card glass-hover ${role.color}`}
            >
              <div className="role-icon">{role.icon}</div>
              <h3>{role.title}</h3>
              <p>{role.desc}</p>
              <button className="btn-icon">
                <ChevronRight size={20} />
              </button>
            </motion.div>
          ))}
        </section>
      </main>

      <footer>
        <div className="container-full footer-content">
          <div className="footer-logo">
            <GraduationCap size={24} />
            <span>AcademiaConnect</span>
          </div>
          <p>© 2026 AcademiaConnect. Éduquer. Innover. Connecter.</p>
        </div>
      </footer>

      {/* moved component-specific styles into HomePage.css to ensure Vite loads them normally */}
    </div>
  );
};

export default HomePage;