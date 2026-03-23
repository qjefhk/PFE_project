import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap, FileText, Sparkles, User, LogOut, Menu, X,
  Briefcase, Users, PlusCircle, ClipboardList, Send, BookOpen,
  Microscope, Shield, Lightbulb
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './Navigation.css';

const Navigation = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const role = user?.type;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinkClass = ({ isActive }) =>
    isActive ? 'nav-link active' : 'nav-link';

  const renderLinks = () => {
    if (role === 'etudiant') {
      return (
        <>
          <NavLink className={getNavLinkClass} to="/etudiant/universities">
            <GraduationCap size={16} /> <span>Universités</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/etudiant/cv-templates">
            <FileText size={16} /> <span>Modèles CV</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/conseils">
            <Lightbulb size={16} /> <span>Conseils</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/etudiant/notifications">
            <User size={16} /> <span>Notifications</span>
          </NavLink>
        </>
      );
    }

    if (role === 'recruteur') {
      return (
        <>
          <NavLink className={getNavLinkClass} to="/recruteur/post-offer">
            <PlusCircle size={16} /> <span>Publier</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/recruteur/my-offers">
            <ClipboardList size={16} /> <span>Mes Offres</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/recruteur/candidates">
            <Users size={16} /> <span>Candidats</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/conseils">
            <Lightbulb size={16} /> <span>Conseils</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/recruteur/notifications">
            <User size={16} /> <span>Notifications</span>
          </NavLink>
        </>
      );
    }

    if (role === 'chercheur') {
      return (
        <>
          <NavLink className={getNavLinkClass} to="/chercheur/offers">
            <FileText size={16} /> <span>Offres</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/chercheur/candidatures">
            <Send size={16} /> <span>Candidatures</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/chercheur/cv-templates">
            <BookOpen size={16} /> <span>Modèles CV</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/conseils">
            <Lightbulb size={16} /> <span>Conseils</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/chercheur/notifications">
            <User size={16} /> <span>Notifications</span>
          </NavLink>
        </>
      );
    }

    if (role === 'admin') {
      return (
        <>
          <NavLink className={getNavLinkClass} to="/admin/users">
            <Users size={16} /> <span>Gérer Utilisateurs</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/admin/universities">
            <GraduationCap size={16} /> <span>Gérer Universités</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/admin/content">
            <FileText size={16} /> <span>Gérer Contenu</span>
          </NavLink>
          <NavLink className={getNavLinkClass} to="/admin/notifications">
            <User size={16} /> <span>Notifications</span>
          </NavLink>
        </>
      );
    }

    return null;
  };

  const logoTo = role === 'etudiant' ? '/etudiant/home'
    : role === 'recruteur' ? '/recruteur/home'
      : role === 'chercheur' ? '/chercheur/home'
        : role === 'admin' ? '/admin/home'
          : '/';

  const LogoIcon = role === 'recruteur' ? Briefcase
    : role === 'chercheur' ? Microscope
      : role === 'admin' ? Shield
        : GraduationCap;

  return (
    <nav className="navbar">
      <div className="nav-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <LogoIcon size={18} />
          <NavLink to={logoTo} className="logo">AcademiaConnect</NavLink>
        </div>

        <div className="nav-links">{renderLinks()}</div>

        <div className="nav-actions">
          {role !== 'admin' && (
            <NavLink to="/ai-assistant" className={({ isActive }) => isActive ? 'nav-action special active' : 'nav-action special'}>
              <Sparkles size={16} />
              <span>Assistant IA</span>
            </NavLink>
          )}
          {user && role !== 'admin' && (
            <NavLink to={`/${role}/profile`} className={({ isActive }) => isActive ? 'nav-action active' : 'nav-action'}>
              <User size={16} />
              <span>Profil</span>
            </NavLink>
          )}
          {user ? (
            <>
              <button className="logout-btn" onClick={handleLogout} title="Déconnexion">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <NavLink to="/login" className="nav-action">Se connecter</NavLink>
          )}
          <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          {renderLinks()}
          {role !== 'admin' && (
            <NavLink to="/ai-assistant" className={getNavLinkClass}>
              <Sparkles size={16} /> <span>Assistant IA</span>
            </NavLink>
          )}
          {user && role !== 'admin' && (
            <NavLink to={`/${role}/profile`} className={getNavLinkClass}>
              <User size={16} /> <span>Profil</span>
            </NavLink>
          )}
          <button
            onClick={handleLogout}
            style={{ border: 'none', background: '#ef4444', color: 'white', padding: '0.5rem', borderRadius: '0.35rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem' }}
          >
            <LogOut size={16} /> <span>Déconnexion</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
