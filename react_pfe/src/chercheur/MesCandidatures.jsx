import React, { useState, useEffect } from 'react';
import {
  Briefcase, Send, User, Sparkles, LogOut, Menu, X,
  ClipboardList, Clock, CheckCircle, XCircle,
  ExternalLink, Microscope, GraduationCap, MapPin,
  FileText, MessageSquare, Lightbulb
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
};

const MesCandidatures = () => {
  const [selectedApp, setSelectedApp] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCandidatures = async () => {
      try {
        const { data } = await api.get('candidatures/');
        // Handle both array response and paginated response (results property)
        const candidaturesData = Array.isArray(data) ? data : (data?.results || []);
        setApplications(candidaturesData.map(c => ({
          id: c.id,
          titre: c.offre_titre || c.offre?.titre || '—',
          labo: c.offre_type || c.offre?.type || '—',
          institution: c.offre_localisation || c.offre?.localisation || '—',
          date: formatDate(c.date_candidature),
          statut: c.statut || 'En attente',
          type: c.offre_type || c.offre?.type || '—',
          message: c.message || ''
        })));
      } catch (error) {
        console.error('Error fetching candidatures:', error);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidatures();
  }, []);

  return (
    <div className="dashboard-container">
      <main className="content">
        <div className="welcome-card">
          <div className="header-flex">
            <div>
              <h2>Mes Candidatures de Recherche</h2>
              <p>Suivez l'état de vos soumissions et vos interactions avec les laboratoires.</p>
            </div>
            <div className="stats-mini">
              <div className="stat-item">
                <span className="stat-num">{applications.length}</span>
                <span className="stat-label">Dossiers</span>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
            <p>Chargement des candidatures...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="no-results" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
            <Send size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
            <p>Aucune candidature pour le moment.</p>
          </div>
        ) : (
          <div className="applications-grid">
            {applications.map((app) => (
              <div key={app.id} className="research-card">
                <div className="card-top">
                  <span className={`type-tag`}>{app.type}</span>
                  <span className={`status-tag ${app.statut.toLowerCase().replace(" ", "-")}`}>
                    {app.statut}
                  </span>
                </div>

                <div className="card-body">
                  <h3>{app.titre}</h3>
                  <div className="lab-info">
                    <Microscope size={14} />
                    <span>{app.labo}</span>
                  </div>
                  <div className="inst-info">
                    <MapPin size={14} />
                    <span>{app.institution}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <div className="date-info">
                    <Clock size={14} />
                    <span>{app.date}</span>
                  </div>
                  <div className="footer-actions">
                    <button className="icon-btn-circle" title="Message au Labo">
                      <MessageSquare size={16} />
                    </button>
                    <button className="btn-details" onClick={() => setSelectedApp(app)}>
                      Consulter
                      <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Détails Candidature */}
        {selectedApp && (
          <div className="modal-overlay" onClick={() => setSelectedApp(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setSelectedApp(null)}>
                <X size={24} />
              </button>

              <div className="modal-header">
                <div>
                  <span className="type-tag-modal">{selectedApp.type}</span>
                  <h2>{selectedApp.titre}</h2>
                  <p className="lab-name-modal">{selectedApp.labo}</p>
                </div>
              </div>

              <div className="modal-body">
                <div className="detail-row">
                  <div className="detail-item">
                    <span className="label">Institution</span>
                    <div className="value-with-icon">
                      <MapPin size={16} />
                      <span>{selectedApp.institution}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <span className="label">Statut Actuel</span>
                    <span className={`status-tag-modal ${selectedApp.statut.toLowerCase().replace(" ", "-")}`}>
                      {selectedApp.statut}
                    </span>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Suivi du dossier</h3>
                  <div className="timeline-mini">
                    <div className="timeline-item-mini active">
                      <div className="timeline-dot-mini"></div>
                      <div className="timeline-content-mini">
                        <p className="timeline-date-mini">{selectedApp.date}</p>
                        <p className="timeline-title-mini">Candidature Soumise</p>
                      </div>
                    </div>
                    {selectedApp.statut !== "En attente" && (
                      <div className="timeline-item-mini active">
                        <div className="timeline-dot-mini"></div>
                        <div className="timeline-content-mini">
                          <p className="timeline-date-mini">En cours</p>
                          <p className="timeline-title-mini">Mise à jour du statut : {selectedApp.statut}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="offer-details-section">
                  <h3>Actions recommandées</h3>
                  <div className="action-cards">
                    <div className="action-card-mini" onClick={() => alert('Ouverture de la messagerie...')}>
                      <MessageSquare size={18} />
                      <span>Contacter le Labo</span>
                    </div>
                    <div className="action-card-mini" onClick={() => alert('Génération du dossier PDF...')}>
                      <FileText size={18} />
                      <span>Voir mon dossier</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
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

      <style>{`
                .dashboard-container {
    min-height: 100vh;
    background: #020617;
    color: white;
}

.navbar {
    background: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(51, 65, 85, 0.5);
    position: sticky;
    top: 0;
    z-index: 100;
}

.nav-content {
    max-width: 1400px;
    margin: 0 auto;
    padding: 1rem 2rem;
    display: flex;
    align-items: center;
    gap: 2rem;
}

.logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: bold;
    color: #3b82f6;
    font-size: 0.9rem;
    text-decoration: none;
}

.nav-links {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
}

.nav-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 1rem;
    color: #94a3b8;
    text-decoration: none;
    border-radius: 0.75rem;
    transition: all 0.2s;
    font-size: 0.95rem;
}

.nav-link:hover {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
}

.nav-link.active {
    background: rgba(59, 130, 246, 0.15);
    color: #3b82f6;
}

.nav-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.nav-action {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 1rem;
    color: #94a3b8;
    text-decoration: none;
    border-radius: 0.75rem;
    transition: all 0.2s;
    font-size: 0.95rem;
}

.nav-action:hover {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
}

.nav-action.special {
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.1);
    border: 1px solid rgba(59, 130, 246, 0.3);
}

.logout-btn {
    padding: 0.65rem;
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 0.75rem;
    color: #ef4444;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.logout-btn:hover {
    background: rgba(239, 68, 68, 0.2);
}

        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
        }

        .mobile-menu {
          display: none;
        }

                .content { padding: 2rem; max-width: 1200px; margin: 0 auto; width: 100%; }

                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.85);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    padding: 2rem;
                }

                .modal-content {
                    background: #1e293b;
                    border: 1px solid rgba(51, 65, 85, 0.5);
                    border-radius: 1.5rem;
                    max-width: 600px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                    position: relative;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                }

                .modal-close {
                    position: absolute;
                    top: 1.25rem;
                    right: 1.25rem;
                    background: rgba(239, 68, 68, 0.1);
                    border: none;
                    color: #ef4444;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: 0.2s;
                }

                .modal-close:hover {
                    background: #ef4444;
                    color: white;
                }

                .modal-header {
                    padding: 2rem 2rem 1.5rem;
                    border-bottom: 1px solid rgba(51, 65, 85, 0.5);
                }

                .type-tag-modal {
                    font-size: 0.7rem;
                    color: #3b82f6;
                    background: rgba(59, 130, 246, 0.1);
                    padding: 0.2rem 0.5rem;
                    border-radius: 0.5rem;
                    font-weight: bold;
                    margin-bottom: 0.5rem;
                    display: inline-block;
                }

                .lab-name-modal {
                    color: #94a3b8;
                    font-size: 1rem;
                    margin-top: 0.25rem;
                }

                .modal-body { padding: 1.5rem 2rem 2rem; }

                .detail-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .label {
                    display: block;
                    font-size: 0.75rem;
                    color: #64748b;
                    text-transform: uppercase;
                    margin-bottom: 0.5rem;
                    letter-spacing: 0.05em;
                }

                .value-with-icon {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: white;
                }

                .status-tag-modal {
                    display: inline-block;
                    padding: 0.4rem 1rem;
                    border-radius: 2rem;
                    font-size: 0.85rem;
                    font-weight: bold;
                }

                .status-tag-modal.entretien { background: #3b82f6; color: white; }
                .status-tag-modal.en-attente { background: rgba(251, 191, 36, 0.1); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.3); }
                .status-tag-modal.refusé { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

                .detail-section h3 {
                    font-size: 1rem;
                    margin-bottom: 1rem;
                    color: #cbd5e1;
                }

                .timeline-mini {
                    position: relative;
                    padding-left: 1.5rem;
                }

                .timeline-mini:before {
                    content: '';
                    position: absolute;
                    left: 0.35rem;
                    top: 0;
                    bottom: 0;
                    width: 2px;
                    background: rgba(51, 65, 85, 0.5);
                }

                .timeline-item-mini {
                    position: relative;
                    padding-bottom: 1.5rem;
                }

                .timeline-dot-mini {
                    position: absolute;
                    left: -1.4rem;
                    top: 0.25rem;
                    width: 0.75rem;
                    height: 0.75rem;
                    background: #1e293b;
                    border: 2px solid #64748b;
                    border-radius: 50%;
                }

                .timeline-item-mini.active .timeline-dot-mini {
                    border-color: #3b82f6;
                    background: #3b82f6;
                }

                .timeline-date-mini {
                    font-size: 0.75rem;
                    color: #64748b;
                }

                .timeline-title-mini {
                    font-size: 0.9rem;
                    color: #e2e8f0;
                }

                .action-cards {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }

                .action-card-mini {
                    background: rgba(51, 65, 85, 0.3);
                    border: 1px solid rgba(51, 65, 85, 0.5);
                    padding: 1rem;
                    border-radius: 0.75rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .action-card-mini:hover {
                    background: rgba(59, 130, 246, 0.1);
                    border-color: #3b82f6;
                    color: #3b82f6;
                }

                /* Footer */
                footer {
                    padding: 2rem;
                    border-top: 1px solid rgba(51, 65, 85, 0.5);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                    margin-top: 4rem;
                }

                .footer-logo {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-weight: bold;
                    color: #3b82f6;
                    font-size: 0.9rem;
                }

                .footer-logo-icon {
                    width: 12px;
                    height: 12px;
                }

                footer p {
                    color: #64748b;
                    font-size: 0.85rem;
                    text-align: center;
                }

                .welcome-card { background: linear-gradient(135deg, rgba(30, 41, 59, 0.4), rgba(15, 23, 42, 0.6)); border: 1px solid rgba(51, 65, 85, 0.5); border-radius: 1rem; padding: 2rem; margin-bottom: 2rem; }
                .header-flex { display: flex; justify-content: space-between; align-items: center; }

                /* Stats Mini */
                .stats-mini { background: rgba(59, 130, 246, 0.1); border-radius: 0.75rem; padding: 1rem 1.5rem; border: 1px solid rgba(59, 130, 246, 0.2); }
                .stat-num { display: block; font-size: 1.5rem; font-weight: bold; color: #3b82f6; line-height: 1; }
                .stat-label { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; }

                /* Grid Layout */
                .applications-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem; }
                
                .research-card { background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(51, 65, 85, 0.5); border-radius: 1.25rem; padding: 1.5rem; transition: all 0.3s ease; position: relative; overflow: hidden; }
                .research-card:hover { transform: translateY(-5px); border-color: #3b82f6; box-shadow: 0 10px 30px rgba(0,0,0,0.3); }

                .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
                .type-tag { font-size: 0.75rem; color: #6366f1; background: rgba(99, 102, 241, 0.1); padding: 0.25rem 0.6rem; border-radius: 0.5rem; font-weight: 600; }
                
                .status-tag { padding: 0.3rem 0.8rem; border-radius: 2rem; font-size: 0.75rem; font-weight: bold; }
                .status-tag.entretien { background: #3b82f6; color: white; }
                .status-tag.en-attente { background: rgba(251, 191, 36, 0.1); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.3); }
                .status-tag.refusé { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

                .card-body h3 { font-size: 1.25rem; margin-bottom: 0.75rem; color: #f8fafc; line-height: 1.4; }
                .lab-info, .inst-info { display: flex; align-items: center; gap: 0.6rem; color: #94a3b8; font-size: 0.9rem; margin-bottom: 0.4rem; }
                
                .card-footer { margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid rgba(51, 65, 85, 0.3); display: flex; justify-content: space-between; align-items: center; }
                .date-info { display: flex; align-items: center; gap: 0.4rem; color: #64748b; font-size: 0.8rem; }
                
                .footer-actions { display: flex; gap: 0.75rem; align-items: center; }
                .icon-btn-circle { background: rgba(51, 65, 85, 0.5); border: none; color: #94a3b8; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.2s; }
                .icon-btn-circle:hover { background: #3b82f6; color: white; }

                .btn-details { background: #1e293b; border: 1px solid rgba(59, 130, 246, 0.5); color: white; padding: 0.5rem 1rem; border-radius: 0.75rem; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: 0.2s; }
                .btn-details:hover { background: #3b82f6; border-color: #3b82f6; }

                @media (max-width: 768px) {
                    .applications-grid { grid-template-columns: 1fr; }
                    .nav-links, .nav-actions { display: none; }
                }
                @media (max-width: 1024px) {
          .nav-links,
          .nav-actions {
            display: none;
          }

          .mobile-toggle {
            display: block;
            margin-left: auto;
          }

          .mobile-menu {
            display: flex;
            flex-direction: column;
            padding: 1rem;
            border-top: 1px solid rgba(51, 65, 85, 0.5);
          }

          .mobile-link {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.85rem 1rem;
            color: #94a3b8;
            text-decoration: none;
            border-radius: 0.75rem;
            transition: all 0.2s;
          }

          .mobile-link:hover {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
          }

          .mobile-link.special {
            color: #60a5fa;
            background: rgba(59, 130, 246, 0.1);
          }

          .mobile-divider {
            height: 1px;
            background: rgba(51, 65, 85, 0.5);
            margin: 0.5rem 0;
          }

          .mobile-logout {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.85rem 1rem;
            background: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.3);
            border-radius: 0.75rem;
            color: #ef4444;
            cursor: pointer;
            margin-top: 0.5rem;
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
            `}</style>
    </div>
  );
};

export default MesCandidatures;