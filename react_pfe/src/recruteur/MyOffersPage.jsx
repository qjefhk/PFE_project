import React, { useState, useEffect } from 'react';
import {
  Briefcase, Users, PlusCircle, User, Sparkles, LogOut,
  Menu, X, ClipboardList, Search, Edit2, Trash2,
  Eye, Lightbulb
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
};

const MyOffersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const navigate = useNavigate();

  // Voir les candidatures pour une offre
  const viewCandidates = (offerId) => {
    navigate('/recruteur/candidates');
  };

  // Modifier une offre
  const editOffer = (offer) => {
    setSelectedOffer(offer);
    // TODO: Ouvrir un modal d'édition ou naviguer vers une page d'édition
    alert(`Modifier l'offre: ${offer.titre}`);
  };

  // Supprimer une offre
  const deleteOffer = async (offerId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) return;
    try {
      await api.delete(`offres/${offerId}/`);
      setOffers(prev => prev.filter(o => o.id !== offerId));
      alert('Offre supprimée avec succès !');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression de l\'offre');
    }
  };

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const { data } = await api.get('offres/');
        setOffers((data.results || data || []).map(o => ({
          id: o.id,
          titre: o.titre,
          type: o.offer_type || o.type || '—',
          lieu: o.localisation,
          salaire: o.salaire ? `${o.salaire} DH` : '—',
          postulants: o.candidatures_count ?? 0,
          date: formatDate(o.date_publication),
          statut: o.statut === 'Ouvert' ? 'Actif' : 'Fermé'
        })));
      } catch (error) {
        console.error('Error fetching offers:', error);
        setOffers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  return (
    <div className="dashboard-container">
      <main className="content">
        <div className="welcome-card">
          <div className="welcome-header">
            <div>
              <h2>Gestion des Offres</h2>
              <p>Consultez, modifiez ou supprimez vos publications en cours.</p>
            </div>
            <button className="btn-action" onClick={() => navigate('/recruteur/post-offer')}>
              <PlusCircle size={18} />
              <span>Nouvelle Offre</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="filter-bar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher une offre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Offers Table */}
        <div className="table-container">
          {loading ? (
            <p style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Chargement des offres...</p>
          ) : offers.length === 0 ? (
            <p style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Aucune offre publiée. Créez-en une depuis « Publier une offre ».</p>
          ) : (
          <table className="offers-table">
            <thead>
              <tr>
                <th>Titre de l'offre</th>
                <th>Type</th>
                <th>Localisation</th>
                <th>Candidats</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr key={offer.id}>
                  <td>
                    <div className="offer-title-cell">
                      <strong>{offer.titre}</strong>
                      <span>{offer.salaire}</span>
                    </div>
                  </td>
                  <td><span className="type-badge">{offer.offer_type}</span></td>
                  <td>{offer.lieu}</td>
                  <td>
                    <div className="candidate-count">
                      <Users size={14} />
                      {offer.postulants}
                    </div>
                  </td>
                  <td>{offer.date}</td>
                  <td>
                    <span className={`status-pill ${offer.statut ? offer.statut.toLowerCase().replace(/\s+/g, '-') : 'inconnu'}`}>
                      {offer.statut || 'Inconnu'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="icon-btn view" title="Voir les candidatures" onClick={() => viewCandidates(offer.id)}><Eye size={16} /></button>
                      <button className="icon-btn edit" title="Modifier" onClick={() => editOffer(offer)}><Edit2 size={16} /></button>
                      <button className="icon-btn delete" title="Supprimer" onClick={() => deleteOffer(offer.id)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </main>

      <footer>
        <div className="footer-logo">
          <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '12px', height: '12px' }}>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#3b82f6' }}>AcademiaConnect</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Connecter l'excellence académique au monde professionnel.</p>
      </footer>

      <style>{`
        .dashboard-container { min-height: 100vh; background: #0f172a; color: white; width: 100%; }
        .content { padding: 2rem; max-width: 1400px; margin: 0 auto; width: 100%; }
        .welcome-card { background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2)); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 1rem; padding: 2rem; margin-bottom: 2rem; }
        .filter-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .search-box { position: relative; flex: 1; max-width: 400px; display: flex; align-items: center; }
        .search-box svg { position: absolute; left: 1rem; color: #94a3b8; }
        .search-box input { width: 100%; background: rgba(30,41,59,0.5); border: 1px solid rgba(51,65,85,0.5); border-radius: 0.75rem; padding: 0.7rem 2.8rem; color: white; }
        .search-box input:focus { border-color: #3b82f6; }

        /* Table Styles */
        .table-container { overflow-x: auto; }
        .offers-table { width: 100%; border-collapse: collapse; text-align: left; min-width: 900px; }
        .offers-table th { padding: 1.25rem; color: #94a3b8; font-weight: 500; font-size: 0.85rem; border-bottom: 1px solid rgba(51, 65, 85, 0.5); }
        .offers-table td { padding: 1.25rem; border-bottom: 1px solid rgba(51, 65, 85, 0.3); }
        .offer-title-cell { display: flex; flex-direction: column; gap: 0.25rem; }
        .offer-title-cell span { font-size: 0.8rem; color: #94a3b8; }
        .type-badge { padding: 0.3rem 0.8rem; background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-radius: 1rem; font-size: 0.75rem; font-weight: 600; }
        .candidate-count { display: flex; align-items: center; gap: 0.4rem; color: #94a3b8; }
        .status-pill { padding: 0.3rem 0.8rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 600; display: inline-block; }
        .status-pill.actif { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .status-pill.fermé { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

        /* Action Buttons */
        .action-btns { display: flex; gap: 0.5rem; }
        .icon-btn { background: rgba(51, 65, 85, 0.4); border: none; color: #94a3b8; padding: 0.5rem; border-radius: 0.5rem; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
        .icon-btn:hover { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
        .icon-btn.view:hover { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
        .icon-btn.edit:hover { background: rgba(251, 191, 36, 0.2); color: #fbbf24; }
        .icon-btn.delete:hover { background: rgba(239, 68, 68, 0.2); color: #ef4444; }

        /* Welcome Header */
        .welcome-header { display: flex; justify-content: space-between; align-items: center; }
        .btn-action { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.25rem; background: #3b82f6; color: white; border: none; border-radius: 0.75rem; cursor: pointer; font-weight: 500; transition: all 0.2s; }
        .btn-action:hover { background: #2563eb; }

        footer { padding: 2rem; border-top: 1px solid rgba(51, 65, 85, 0.5); text-align: center; color: #94a3b8; margin-top: 2rem; }
        .footer-logo { display: flex; justify-content: center; align-items: center; gap: 0.5rem; }

        @media (max-width: 768px) {
          .welcome-header { flex-direction: column; gap: 1rem; align-items: flex-start; }
          .offers-table { min-width: 700px; }
        }
      `}</style>
    </div>
  );
};

export default MyOffersPage;