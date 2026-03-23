import React, { useState, useEffect } from 'react';
import { Microscope, FileText, Users, BookOpen, Send, User, Sparkles, LogOut, Menu, X, Search, MapPin, Briefcase, Clock, DollarSign, Filter, Lightbulb } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Mappe une offre API vers le format d'affichage
const apiOfferToDisplay = (o) => {
  const posted = o.date_publication ? o.date_publication.slice(0, 10) : '';
  const requirements = (o.competences || '').split(',').map(s => s.trim()).filter(Boolean);
  const tags = requirements.length ? requirements.slice(0, 4) : [o.type];
  return {
    id: o.id,
    title: o.titre,
    organization: o.recruteur_first_name ? `${o.recruteur_first_name} ${o.recruteur_last_name || ''}`.trim() : 'Organisation',
    location: o.localisation || '',
    type: o.type || '',
    domain: o.type || '',
    salary: o.salaire ? `${o.salaire} MAD` : 'Non précisé',
    postedDate: posted,
    description: o.description || '',
    requirements: requirements.length ? requirements : ['Voir description'],
    tags,
    isNew: false,
    isUrgent: false
  };
};

const OffersPage = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [applyLoading, setApplyLoading] = useState(null);
  const [applyError, setApplyError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const { data } = await api.get('offres/');
      // Handle both array response and paginated response (results property)
      const offersData = Array.isArray(data) ? data : (data?.results || []);
      setOffers(offersData.map(apiOfferToDisplay));
    } catch (error) {
      console.error('Error fetching offers:', error);
      setOffers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredOffers = offers.filter(offer => {
    const matchesSearch = offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || offer.type === selectedType;
    const matchesDomain = selectedDomain === 'all' || offer.domain === selectedDomain;
    return matchesSearch && matchesType && matchesDomain;
  });

  const types = ['all', ...new Set(offers.map(o => o.type))];
  const domains = ['all', ...new Set(offers.map(o => o.domain))];

  const getDaysAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const days = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Aujourd hui';
    if (days === 1) return 'Hier';
    return `Il y a ${days} jours`;
  };

  const handleApply = async (offer) => {
    setApplyError('');
    setApplyLoading(offer.id);
    try {
      await api.post('candidatures/', { offre: offer.id, message: '' });
      alert(`Candidature envoyée pour le poste : "${offer.title}". Bonne chance !`);
      setSelectedOffer(null);
    } catch (error) {
      const msg = error.response?.data?.detail || error.response?.data || error.message;
      setApplyError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    } finally {
      setApplyLoading(null);
    }
  };

  return (    <>    <div className="dashboard-container">
      <main className="content">
          <div className="page-header">
            <div>
              <h1>Offres de Recherche</h1>
              <p>Trouvez les meilleures opportunités de recherche pour votre carrière</p>
            </div>
            <div className="header-stats">
              <div className="stat-badge">
                <FileText size={20} />
                <span>{offers.length} offres disponibles</span>
              </div>
            </div>
          </div>

          <div className="filters-section">
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Rechercher par titre, organisation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {types.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'Tous les types' : type}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
            >
              {domains.map(domain => (
                <option key={domain} value={domain}>
                  {domain === 'all' ? 'Tous les domaines' : domain}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Chargement des offres...</p>
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="no-results">
              <FileText size={48} />
              <h3>Aucune offre trouvée</h3>
              <p>Essayez de modifier vos filtres de recherche</p>
            </div>
          ) : (
            <div className="offers-list">
              {filteredOffers.map(offer => (
                <div key={offer.id} className="offer-card">
                  <div className="offer-header">
                    <div className="offer-title-section">
                      <h3>{offer.title}</h3>
                      <p className="organization">{offer.organization}</p>
                    </div>
                    <div className="offer-badges">
                      {offer.isNew && <span className="badge new">Nouveau</span>}
                      {offer.isUrgent && <span className="badge urgent">Urgent</span>}
                      <span className="badge type">{offer.type}</span>
                    </div>
                  </div>

                  <div className="offer-meta">
                    <div className="meta-item">
                      <MapPin size={16} />
                      <span>{offer.location}</span>
                    </div>
                    <div className="meta-item">
                      <Briefcase size={16} />
                      <span>{offer.domain}</span>
                    </div>
                    <div className="meta-item">
                      <DollarSign size={16} />
                      <span>{offer.salary}</span>
                    </div>
                    <div className="meta-item">
                      <Clock size={16} />
                      <span>{getDaysAgo(offer.postedDate)}</span>
                    </div>
                  </div>

                  <p className="offer-description">{offer.description}</p>

                  <div className="requirements">
                    <h4>Exigences:</h4>
                    <ul>
                      {offer.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="offer-tags">
                    {offer.tags.map((tag, idx) => (
                      <span key={idx} className="tag">{tag}</span>
                    ))}
                  </div>

                  <div className="offer-actions">
                    <button className="btn-details" onClick={() => setSelectedOffer(offer)}>Voir détails</button>
                    <button className="btn-apply" onClick={() => handleApply(offer)}>Postuler</button>
                  </div>
                </div>
              ))}
            </div>
          )}


          {/* Modal Détails Offre */}
          {selectedOffer && (
            <div className="modal-overlay" onClick={() => setSelectedOffer(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={() => setSelectedOffer(null)}>
                  <X size={24} />
                </button>

                <div className="modal-header">
                  <div>
                    <h2>{selectedOffer.title}</h2>
                    <p className="organization-modal">{selectedOffer.organization} • {selectedOffer.location}</p>
                  </div>
                </div>

                <div className="modal-body">
                  <div className="offer-badges-modal">
                    <span className="badge type">{selectedOffer.type}</span>
                    <span className="badge domain">{selectedOffer.domain}</span>
                  </div>

                  <div className="offer-details-section">
                    <h3>Description du poste</h3>
                    <p>{selectedOffer.description}</p>
                  </div>

                  <div className="offer-details-section">
                    <h3>Exigences</h3>
                    <ul>
                      {selectedOffer.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="offer-details-section">
                    <h3>Rémunération</h3>
                    <div className="salary-info">
                      <DollarSign size={20} />
                      <span>{selectedOffer.salary}</span>
                    </div>
                  </div>
                </div>

                <div className="modal-actions">
                  {applyError && <p style={{ color: '#ef4444', marginBottom: '0.5rem' }}>{applyError}</p>}
                  <button className="btn-apply-modal" disabled={applyLoading === selectedOffer?.id} onClick={() => handleApply(selectedOffer)}>
                    {applyLoading === selectedOffer?.id ? 'Envoi...' : 'Confirmer la candidature'}
                  </button>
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
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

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

        .content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: #94a3b8;
        }

        .stat-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.75rem;
          color: #3b82f6;
          font-weight: 600;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.82);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .modal-content {
          background: #0f172a;
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 1.5rem;
          max-width: 700px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .modal-close {
          position: absolute;
          top: 1.5rem;
          right: 1.5rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #ef4444;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .modal-close:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: rotate(90deg);
        }

        .modal-header {
          padding: 2rem 2.5rem 1.5rem;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
        }

        .modal-header h2 {
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
          color: white;
        }

        .organization-modal {
          color: #3b82f6;
          font-weight: 600;
          font-size: 1.1rem;
        }

        .modal-body {
          padding: 2rem 2.5rem;
        }

        .offer-badges-modal {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .offer-details-section {
          margin-bottom: 2rem;
        }

        .offer-details-section h3 {
          font-size: 1.1rem;
          margin-bottom: 1rem;
          color: #e2e8f0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .offer-details-section p {
          color: #94a3b8;
          line-height: 1.7;
        }

        .offer-details-section ul {
          list-style: none;
        }

        .offer-details-section li {
          margin-bottom: 0.75rem;
          padding-left: 1.5rem;
          position: relative;
          color: #94a3b8;
        }

        .offer-details-section li:before {
          content: '→';
          position: absolute;
          left: 0;
          color: #3b82f6;
          font-weight: bold;
        }

        .salary-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #3b82f6;
          font-weight: bold;
          font-size: 1.25rem;
          background: rgba(59, 130, 246, 0.1);
          padding: 1rem;
          border-radius: 1rem;
          border: 1px dashed rgba(59, 130, 246, 0.3);
        }

        .modal-actions {
          padding: 0 2.5rem 2.5rem;
        }

        .btn-apply-modal {
          width: 100%;
          padding: 1.25rem;
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          border: none;
          border-radius: 1rem;
          color: white;
          font-weight: bold;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.3);
        }

        .btn-apply-modal:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.4);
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

        .filters-section {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .search-box {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-box svg {
          position: absolute;
          left: 1.25rem;
          color: #64748b;
        }

        .search-box input {
          width: 100%;
          padding: 0.9rem 1rem 0.9rem 3.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
        }

        .search-box input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .filter-select {
          padding: 0.9rem 1.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.95rem;
          outline: none;
          cursor: pointer;
        }

        .offers-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .offer-card {
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 1rem;
          padding: 2rem;
          transition: all 0.3s;
        }

        .offer-card:hover {
          border-color: #3b82f6;
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.2);
        }

        .offer-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.25rem;
        }

        .offer-title-section h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .organization {
          color: #94a3b8;
          font-size: 1rem;
        }

        .offer-badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .badge {
          padding: 0.4rem 0.85rem;
          border-radius: 0.5rem;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .badge.new {
          background: rgba(59, 130, 246, 0.2);
          border: 1px solid rgba(59, 130, 246, 0.3);
          color: #3b82f6;
        }

        .badge.urgent {
          background: rgba(251, 191, 36, 0.2);
          border: 1px solid rgba(251, 191, 36, 0.3);
          color: #fbbf24;
        }

        .badge.type {
          background: rgba(59, 130, 246, 0.2);
          border: 1px solid rgba(59, 130, 246, 0.3);
          color: #3b82f6;
        }

        .offer-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-bottom: 1.25rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #94a3b8;
          font-size: 0.9rem;
        }

        .meta-item svg {
          color: #3b82f6;
        }

        .offer-description {
          color: #e2e8f0;
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .requirements {
          margin-bottom: 1.5rem;
        }

        .requirements h4 {
          font-size: 1rem;
          margin-bottom: 0.75rem;
          color: #e2e8f0;
        }

        .requirements ul {
          list-style: none;
          padding: 0;
        }

        .requirements li {
          padding: 0.5rem 0;
          padding-left: 1.5rem;
          position: relative;
          color: #94a3b8;
          font-size: 0.9rem;
        }

        .requirements li:before {
          content: '✓';
          position: absolute;
          left: 0;
          color: #3b82f6;
          font-weight: bold;
        }

        .offer-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .tag {
          padding: 0.4rem 0.85rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.5rem;
          font-size: 0.8rem;
          color: #3b82f6;
        }

        .offer-actions {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 1rem;
        }

        .btn-details {
          padding: 0.85rem 1.5rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.75rem;
          color: #3b82f6;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-details:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .btn-apply {
          padding: 0.85rem 1.5rem;
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-apply:hover {
          transform: scale(1.02);
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.4);
        }

        .loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          color: #94a3b8;
        }

        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid rgba(59, 130, 246, 0.2);
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .no-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          color: #94a3b8;
          text-align: center;
        }

        .no-results svg {
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .no-results h3 {
          margin-bottom: 0.5rem;
          color: white;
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

          .mobile-link.active {
            background: rgba(59, 130, 246, 0.15);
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

          .filters-section {
            flex-direction: column;
          }

          .offer-actions {
            grid-template-columns: 1fr;
          }

          .page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }
      `}</style>
    </>
  );
};

export default OffersPage;
