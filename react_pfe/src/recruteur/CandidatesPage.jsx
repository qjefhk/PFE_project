import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Briefcase, Users, PlusCircle, User, Sparkles, LogOut,
  Menu, X, ClipboardList, Search, Eye, CheckCircle,
  XCircle, Clock, Download, Filter, Mail, Lightbulb, Check, Ban
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const CandidatesPage = () => {
  const [filterStatus, setFilterStatus] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCandidates = async () => {
    console.log('Fetching candidates from API, token exists?', !!localStorage.getItem('token'));
    try {
      const { data } = await api.get('candidatures/');
      const list = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
      if (!Array.isArray(list)) {
        console.warn('candidatures API returned unexpected payload', data);
      }
      setCandidates(list);
    } catch (error) {
      console.error('Error fetching candidates:', error.response || error.message || error);
      if (error.response?.status === 401) {
        console.warn('Unauthorized - vérifier token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('CandidatesPage mounted');
    fetchCandidates();
  }, []);

  // Filtrer les candidats par statut et recherche
  const safeCandidates = Array.isArray(candidates) ? candidates : [];
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredCandidates = safeCandidates.filter(candidate => {
    const matchesStatus = filterStatus === "Tous" ||
      (filterStatus === "En attente" && candidate.statut === "En attente") ||
      (filterStatus === "Entretien" && candidate.statut === "Entretien") ||
      (filterStatus === "Accepté" && candidate.statut === "Accepté") ||
      (filterStatus === "Refusé" && candidate.statut === "Refusé");

    const candidatsNom = candidate?.chercheur_prenom?.toString().toLowerCase() || '';
    const candidatsPrenom = candidate?.chercheur_nom?.toString().toLowerCase() || '';
    const candidatsEmail = candidate?.chercheur_email?.toString().toLowerCase() || '';
    const offreTitre = candidate?.offre_titre?.toString().toLowerCase() || '';

    const matchesSearch = !normalizedSearch ||
      candidatsNom.includes(normalizedSearch) ||
      candidatsPrenom.includes(normalizedSearch) ||
      candidatsEmail.includes(normalizedSearch) ||
      offreTitre.includes(normalizedSearch);

    return matchesStatus && matchesSearch;
  });

  // Mettre à jour le statut d'une candidature
  const updateCandidatureStatus = async (candidateId, newStatus) => {
    try {
      const { data } = await api.patch(`candidatures/${candidateId}/`, { statut: newStatus });
      setCandidates(prev => prev.map(c =>
        c.id === candidateId ? { ...c, statut: data.statut ?? newStatus } : c
      ));
      setSelectedCandidate(prev => prev && prev.id === candidateId ? { ...prev, statut: data.statut ?? newStatus } : prev);
      alert(`Candidature ${newStatus === 'Accepté' ? 'acceptée' : 'refusée'} avec succès !`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  // Voir le profil du candidat
  const viewProfile = (candidate) => {
    setSelectedCandidate(candidate);
  };

  // Contacter par email
  const contactCandidate = (email) => {
    window.location.href = `mailto:${email}`;
  };

  // Télécharger le CV (simulation)
  const downloadCV = (candidate) => {
    alert(`Téléchargement du CV de ${candidate.chercheur_prenom} ${candidate.chercheur_nom}...`);
  };

  return (
    <div className="dashboard-container">
      <main className="content">
        <div className="welcome-card">
          <h2>Gestion des Candidatures</h2>
          <p>Analysez les profils des chercheurs et gérez le processus de sélection.</p>
        </div>

        {/* Filters Row */}
        <div className="filter-row">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un candidat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-btns">
            <button
              className={`filter-btn ${filterStatus === "Tous" ? "active" : ""}`}
              onClick={() => setFilterStatus("Tous")}
            >
              Tous
            </button>
            <button
              className={`filter-btn ${filterStatus === "En attente" ? "active" : ""}`}
              onClick={() => setFilterStatus("En attente")}
            >
              En attente
            </button>
            <button
              className={`filter-btn ${filterStatus === "Entretien" ? "active" : ""}`}
              onClick={() => setFilterStatus("Entretien")}
            >
              Entretien
            </button>
            <button
              className={`filter-btn ${filterStatus === "Accepté" ? "active" : ""}`}
              onClick={() => setFilterStatus("Accepté")}
            >
              Accepté
            </button>
            <button
              className={`filter-btn ${filterStatus === "Refusé" ? "active" : ""}`}
              onClick={() => setFilterStatus("Refusé")}
            >
              Refusé
            </button>
          </div>
        </div>

        {/* Candidates Table */}
        <div className="table-container">
          <table className="candidates-table">
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Offre Ciblée</th>
                <th>Expérience</th>
                <th>Date d'envoi</th>
                <th>Statut</th>
                <th>Actions</th>
                <th>Décision</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    Chargement des candidatures...
                  </td>
                </tr>
              ) : filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                    Aucune candidature trouvée
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((candidate) => (
                  <tr key={candidate.id}>
                    <td>
                      <div className="candidate-info">
                        <div className="avatar">
                          {(candidate.chercheur_prenom || 'U').charAt(0)}
                        </div>
                        <div>
                          <strong>{candidate.chercheur_prenom} {candidate.chercheur_nom}</strong>
                          <span>{candidate.chercheur_email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{candidate.offre_titre}</td>
                    <td>-</td>
                    <td>{candidate.date_candidature ? new Date(candidate.date_candidature).toLocaleDateString() : '—'}</td>
                    <td>
                      <span className={`status-pill ${candidate.statut ? candidate.statut.toLowerCase().replace(/\s+/g, '-') : 'inconnu'}`}>
                        {candidate.statut === "Entretien" && <Clock size={12} />}
                        {candidate.statut === "Accepté" && <CheckCircle size={12} />}
                        {candidate.statut === "Refusé" && <XCircle size={12} />}
                        {candidate.statut || '—'}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="icon-btn view"
                          title="Voir le profil"
                          onClick={() => viewProfile(candidate)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="icon-btn download"
                          title="Télécharger CV"
                          onClick={() => downloadCV(candidate)}
                        >
                          <Download size={16} />
                        </button>
                        <button
                          className="icon-btn mail"
                          title="Contacter"
                          onClick={() => contactCandidate(candidate.chercheur_email)}
                        >
                          <Mail size={16} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="decision-btns">
                        <button
                          className="decision-btn accept"
                          title="Accepter"
                          onClick={() => updateCandidatureStatus(candidate.id, 'Accepté')}
                          disabled={candidate.statut === 'Accepté'}
                        >
                          <Check size={16} />
                          <span>Accepter</span>
                        </button>
                        <button
                          className="decision-btn reject"
                          title="Refuser"
                          onClick={() => updateCandidatureStatus(candidate.id, 'Refusé')}
                          disabled={candidate.statut === 'Refusé'}
                        >
                          <Ban size={16} />
                          <span>Refuser</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal Profil Candidat */}
      {selectedCandidate && (
        <div className="modal-overlay" onClick={() => setSelectedCandidate(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedCandidate(null)}>
              <X size={24} />
            </button>
            <div className="modal-header">
              <div className="modal-avatar">
                {(selectedCandidate.chercheur_prenom || 'U').charAt(0)}
              </div>
              <div>
                <h2>{selectedCandidate.chercheur_prenom} {selectedCandidate.chercheur_nom}</h2>
                <p>{selectedCandidate.chercheur_email}</p>
              </div>
            </div>
            <div className="modal-body">
              <div className="info-row">
                <strong>Offre ciblée:</strong>
                <span>{selectedCandidate.offre_titre}</span>
              </div>
              <div className="info-row">
                <strong>Date de candidature:</strong>
                <span>{selectedCandidate.date_candidature ? new Date(selectedCandidate.date_candidature).toLocaleDateString() : '—'}</span>
              </div>
              <div className="info-row">
                <strong>Statut actuel:</strong>
                <span className={`status-pill ${selectedCandidate.statut ? selectedCandidate.statut.toLowerCase().replace(/\s+/g, '-') : 'inconnu'}`}>
                  {selectedCandidate.statut || 'Inconnu'}
                </span>
              </div>
              {selectedCandidate.lettre_motivation && (
                <div className="info-section">
                  <strong>Lettre de motivation:</strong>
                  <p>{selectedCandidate.lettre_motivation}</p>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button
                className="modal-btn accept"
                onClick={() => {
                  updateCandidatureStatus(selectedCandidate.id, 'Accepté');
                  setSelectedCandidate(null);
                }}
              >
                <Check size={18} />
                Accepter la candidature
              </button>
              <button
                className="modal-btn reject"
                onClick={() => {
                  updateCandidatureStatus(selectedCandidate.id, 'Refusé');
                  setSelectedCandidate(null);
                }}
              >
                <Ban size={18} />
                Refuser la candidature
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        <div className="footer-logo">
          <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '12px', height: '12px' }}>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#3b82f6' }}>AcademiaConnect</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Connecter l'excellence académique.</p>
      </footer>

      <style>{`
        .dashboard-container { min-height: 100vh; background: #0f172a; color: white; width: 100%; }
        .content { padding: 2rem; max-width: 1400px; margin: 0 auto; width: 100%; }
        .welcome-card { background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2)); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 1rem; padding: 2rem; margin-bottom: 2rem; }
        .filter-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; gap: 1rem; flex-wrap: wrap; }
        .search-box { position: relative; flex: 1; max-width: 400px; display: flex; align-items: center; }
        .search-box svg { position: absolute; left: 1rem; color: #94a3b8; }
        .search-box input { width: 100%; background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(51, 65, 85, 0.5); border-radius: 0.75rem; padding: 0.75rem 2.8rem; color: white; outline: none; }
        .search-box input:focus { border-color: #3b82f6; }

        /* Filter Buttons */
        .filter-btns { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .filter-btn { padding: 0.6rem 1rem; background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(51, 65, 85, 0.5); border-radius: 0.5rem; color: #94a3b8; cursor: pointer; transition: all 0.2s; font-size: 0.85rem; font-weight: 500; }
        .filter-btn:hover { background: rgba(59, 130, 246, 0.1); border-color: #3b82f6; color: #3b82f6; }
        .filter-btn.active { background: rgba(59, 130, 246, 0.15); border-color: #3b82f6; color: #3b82f6; }

        .candidates-table { width: 100%; border-collapse: collapse; text-align: left; min-width: 900px; }
        .candidates-table th { padding: 1.25rem; color: #94a3b8; font-weight: 500; font-size: 0.85rem; border-bottom: 1px solid rgba(51, 65, 85, 0.5); }
        .candidates-table td { padding: 1.25rem; border-bottom: 1px solid rgba(51, 65, 85, 0.3); }

        .candidate-info { display: flex; align-items: center; gap: 1rem; }
        .avatar { width: 40px; height: 40px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; flex-shrink: 0; }
        .candidate-info div { display: flex; flex-direction: column; }
        .candidate-info span { font-size: 0.8rem; color: #94a3b8; }

        .status-pill { padding: 0.3rem 0.8rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 600; display: inline-flex; align-items: center; gap: 0.4rem; width: fit-content; }
        .status-pill.entretien { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .status-pill.en-attente { background: rgba(251, 191, 36, 0.1); color: #fbbf24; }
        .status-pill.refusé { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .status-pill.accepté { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .status-pill.inconnu { background: rgba(107, 114, 128, 0.15); color: #cbd5e1; }

        .action-btns { display: flex; gap: 0.5rem; }
        .icon-btn { background: rgba(51, 65, 85, 0.4); border: none; color: #94a3b8; padding: 0.5rem; border-radius: 0.5rem; cursor: pointer; transition: 0.2s; }
        .icon-btn:hover { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }

        .decision-btns { display: flex; gap: 0.5rem; }
        .decision-btn { display: flex; align-items: center; gap: 0.35rem; padding: 0.4rem 0.75rem; border-radius: 0.5rem; border: none; cursor: pointer; font-size: 0.8rem; font-weight: 500; transition: 0.2s; }
        .decision-btn.accept { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
        .decision-btn.accept:hover:not(:disabled) { background: rgba(16, 185, 129, 0.25); }
        .decision-btn.reject { background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); }
        .decision-btn.reject:hover:not(:disabled) { background: rgba(239, 68, 68, 0.25); }
        .decision-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Modal Styles */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem; }
        .modal-content { background: #0f172a; border: 1px solid rgba(51, 65, 85, 0.5); border-radius: 1.5rem; max-width: 550px; width: 100%; max-height: 90vh; overflow-y: auto; position: relative; }
        .modal-close { position: absolute; top: 1.5rem; right: 1.5rem; background: none; border: none; color: #94a3b8; cursor: pointer; }
        .modal-close:hover { color: white; }
        .modal-header { padding: 2rem; border-bottom: 1px solid rgba(51, 65, 85, 0.5); display: flex; gap: 1.5rem; align-items: center; }
        .modal-avatar { width: 64px; height: 64px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.75rem; font-weight: bold; color: white; }
        .modal-header h2 { margin: 0 0 0.25rem 0; font-size: 1.35rem; }
        .modal-header p { margin: 0; color: #94a3b8; font-size: 0.9rem; }
        .modal-body { padding: 2rem; }
        .info-row { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid rgba(51, 65, 85, 0.3); }
        .info-row strong { color: #94a3b8; font-weight: 500; }
        .info-section { margin-top: 1.5rem; }
        .info-section strong { display: block; color: #94a3b8; margin-bottom: 0.75rem; }
        .info-section p { background: rgba(30, 41, 59, 0.5); padding: 1rem; border-radius: 0.75rem; line-height: 1.6; color: #e2e8f0; }
        .modal-actions { padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 65, 85, 0.5); display: flex; gap: 1rem; }
        .modal-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.85rem; border-radius: 0.75rem; border: none; cursor: pointer; font-weight: 600; transition: 0.2s; }
        .modal-btn.accept { background: #10b981; color: white; }
        .modal-btn.accept:hover { background: #059669; }
        .modal-btn.reject { background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); }
        .modal-btn.reject:hover { background: rgba(239, 68, 68, 0.25); }

        footer { padding: 2rem; border-top: 1px solid rgba(51, 65, 85, 0.5); text-align: center; color: #94a3b8; margin-top: 2rem; }
        .footer-logo { display: flex; justify-content: center; align-items: center; gap: 0.5rem; }

        /* Responsive */
        @media (max-width: 1024px) {
          .nav-links, .nav-actions { display: none; }
          .mobile-toggle { display: block; margin-left: auto; }
          .mobile-menu { display: flex; flex-direction: column; padding: 1rem; border-top: 1px solid rgba(51, 65, 85, 0.5); }
          .mobile-link { display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; color: #94a3b8; text-decoration: none; border-radius: 0.75rem; transition: all 0.2s; }
          .mobile-link:hover:not(.disabled) { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
          .mobile-link.disabled { opacity: 0.5; cursor: not-allowed; }
          .mobile-link.special { color: #a78bfa; background: rgba(167, 139, 250, 0.1); }
          .mobile-divider { height: 1px; background: rgba(51, 65, 85, 0.5); margin: 0.5rem 0; }
          .mobile-logout { display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 0.75rem; color: #ef4444; cursor: pointer; margin-top: 0.5rem; }
          .filter-row { flex-direction: column; align-items: stretch; }
          .search-box { max-width: 100%; }
          .decision-btn span { display: none; }
        }
      `}</style>
    </div>
  );
};

export default CandidatesPage;