import React, { useState, useEffect } from 'react';
import { Shield, Users, GraduationCap, FileText, Briefcase, Bell } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import './admin.css';


const AdminHome = () => {
  const [stats, setStats] = useState({
    users: 0,
    universities: 0,
    offers: 0,
    candidatures: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, universitiesRes, offersRes, candidaturesRes] = await Promise.all([
          api.get('utilisateurs/'),
          api.get('universites/'),
          api.get('offres/'),
          api.get('candidatures/')
        ]);
        // Handle both paginated and non-paginated responses
        const getCount = (res) => {
          if (Array.isArray(res.data)) return res.data.length;
          return res.data.count || (res.data.results ? res.data.results.length : 0);
        };
        setStats({
          users: getCount(usersRes),
          universities: getCount(universitiesRes),
          offers: getCount(offersRes),
          candidatures: getCount(candidaturesRes)
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        // If unauthorized, redirect to login so user can re-authenticate
        if (error.response?.status === 401) {
          // clear possible stale auth info and redirect
          try { localStorage.removeItem('token'); localStorage.removeItem('user'); } catch (e) { 
            console.error('Error clearing local storage:', e);
           }
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [navigate]);

  return (
    <div className="dashboard-container">
        <main className="content">
          <div className="welcome-card">
            <h2>Panneau d'Administration 🛡️</h2>
            <p>Gérez les utilisateurs, universités et contenus de la plateforme AcademiaConnect</p>
          </div>

          {/* Statistiques dynamiques */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon users">
                <Users size={24} />
              </div>
              <div>
                <h3>{loading ? '...' : stats.users}</h3>
                <p>Utilisateurs</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon universities">
                <GraduationCap size={24} />
              </div>
              <div>
                <h3>{loading ? '...' : stats.universities}</h3>
                <p>Universités</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon offers">
                <Briefcase size={24} />
              </div>
              <div>
                <h3>{loading ? '...' : stats.offers}</h3>
                <p>Offres publiées</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon candidatures">
                <FileText size={24} />
              </div>
              <div>
                <h3>{loading ? '...' : stats.candidatures}</h3>
                <p>Candidatures</p>
              </div>
            </div>
          </div>

          {/* Cartes d'actions rapides */}
          <div className="admin-cards">
            <div className="admin-card users-card">
              <div className="card-header">
                <div className="card-icon">
                  <Users size={32} />
                </div>
                <h3>Gérer les Utilisateurs</h3>
              </div>
              <p>Visualiser, ajouter, modifier et supprimer les comptes utilisateurs</p>
              <ul className="feature-list">
                <li>Ajouter de nouveaux utilisateurs</li>
                <li>Modifier les informations</li>
                <li>Rechercher par nom, email, rôle</li>
                <li>Supprimer des comptes</li>
              </ul>
              <Link to="/admin/users" className="btn-manage users">
                Gérer les utilisateurs →
              </Link>
            </div>

            <div className="admin-card universities-card">
              <div className="card-header">
                <div className="card-icon">
                  <GraduationCap size={32} />
                </div>
                <h3>Gérer les Universités</h3>
              </div>
              <p>CRUD complet sur les universités et écoles de la plateforme</p>
              <ul className="feature-list">
                <li>Ajouter de nouvelles universités</li>
                <li>Modifier les informations</li>
                <li>Définir les seuils et dates</li>
                <li>Supprimer des universités</li>
              </ul>
              <Link to="/admin/universities" className="btn-manage universities">
                Gérer les universités →
              </Link>
            </div>

            <div className="admin-card content-card">
              <div className="card-header">
                <div className="card-icon">
                  <FileText size={32} />
                </div>
                <h3>Gérer le Contenu</h3>
              </div>
              <p>Modérer les offres, conseils et ressources publiées</p>
              <ul className="feature-list">
                <li>Voir toutes les offres</li>
                <li>Modérer les conseils</li>
                <li>Supprimer le contenu inapproprié</li>
                <li>Gérer les candidatures</li>
              </ul>
              <Link to="/admin/content" className="btn-manage content">
                Gérer le contenu →
              </Link>
            </div>

            <div className="admin-card notifications-card">
              <div className="card-header">
                <div className="card-icon">
                  <Bell size={32} />
                </div>
                <h3>Gérer les Notifications</h3>
              </div>
              <p>Visualiser et gérer toutes les notifications de la plateforme</p>
              <ul className="feature-list">
                <li>Voir toutes les notifications</li>
                <li>Marquer comme lues</li>
                <li>Supprimer les notifications</li>
                <li>Filtrer par statut</li>
              </ul>
              <Link to="/admin/notifications" className="btn-manage notifications">
                Gérer les notifications →
              </Link>
            </div>
          </div>

          {/* Accès rapide à l'admin Django */}
          <div className="django-admin-card">
            <div className="django-header">
              <Shield size={24} />
              <h3>Administration Django</h3>
            </div>
            <p>Accédez à l'interface d'administration Django pour une gestion avancée de la base de données.</p>
            <button
              type="button"
              className="btn-django"
              onClick={() => window.open('http://localhost:8000/admin/', '_blank', 'noopener,noreferrer')}
              style={{ cursor: 'pointer', backgroundColor: '#4F46E5', color: '#FFFFFF', border: 'none', padding: '10px 20px', borderRadius: '5px' }}
            >
              Ouvrir l'Admin Django →
            </button>
          </div>
        </main>

        <footer>
          <div className="footer-logo">
            <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <span>AcademiaConnect</span>
          </div>
          <p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p>
        </footer>
      </div>
  );
};

export default AdminHome;