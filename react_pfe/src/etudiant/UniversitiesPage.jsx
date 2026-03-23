import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, Users, Award, Globe, Calendar, Clock, GraduationCap, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';


// Mappe la réponse API vers le format attendu par l'UI
const apiToUi = (u) => ({
  id: u.id,
  name: u.nom,
  country: u.pays || 'Maroc',
  city: u.ville || '',
  logo: '🎓',
  rating: u.seuil != null ? Math.min(5, (u.seuil / 20) * 5).toFixed(1) : 4.0,
  seuil: u.seuil,
  students: null,
  programs: u.filieres ? u.filieres.split(/[,;]/).filter(Boolean).length : null,
  filieres: u.filieres || '',
  type_bac_cible: u.type_bac_cible || '',
  description: u.description || '',
  founded: null,
  website: u.site_web ? (u.site_web.startsWith('http') ? u.site_web : `https://${u.site_web}`) : '',
  date_concours: u.date_concours || '',
  date_debut_inscription: u.date_debut_inscription || '',
  date_fin_inscription: u.date_fin_inscription || '',
  statut: u.statut || 'Ouvert',
  type_etablissement: u.type_etablissement || 'Public'
});

const UniversitiesPage = () => {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [favoriteMap, setFavoriteMap] = useState({}); // universityId -> favoriteId
  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;

    const fetchUniversities = async () => {
      try {
        let url = 'universites/';
        let all = [];
        while (url) {
          const { data } = await api.get(url);
          const list = data.results || data;
          if (!Array.isArray(list)) {
            break;
          }
          all = all.concat(list);
          url = data.next ? data.next.replace(api.defaults.baseURL, '') : null;
        }
        if (mounted) setUniversities(all.map(apiToUi));
      } catch (error) {
        console.error('Error fetching universities:', error);
        if (mounted) setUniversities([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const fetchFavorites = async () => {
      if (!user) return;
      try {
        const { data } = await api.get('favorites/');
        const list = data.results || data;
        if (!Array.isArray(list)) return;
        if (mounted) {
          const map = {};
          list.forEach((fav) => {
            if (fav.university != null) {
              map[fav.university] = fav.id;
            }
          });
          setFavoriteMap(map);
        }
      } catch (error) {
        console.warn('Unable to fetch favorites', error);
      }
    };

    fetchUniversities();
    fetchFavorites();

    return () => { mounted = false; };
  }, [user]);

  const handleToggleFavorite = async (uniId) => {
    if (!user) {
      alert('Veuillez vous connecter pour ajouter aux favoris.');
      return;
    }

    const favoriteId = favoriteMap[uniId];
    if (favoriteId) {
      try {
        await api.delete(`favorites/${favoriteId}/`);
        setFavoriteMap((prev) => {
          const next = { ...prev };
          delete next[uniId];
          return next;
        });
        alert('Favori supprimé');
      } catch (error) {
        console.error('Unable to remove favorite', error);
        alert('Erreur lors de la suppression du favori.');
      }
      return;
    }

    try {
      const { data } = await api.post('favorites/', { university: uniId });
      setFavoriteMap((prev) => ({ ...prev, [uniId]: data.id }));
      alert('Ajouté aux favoris');
    } catch (error) {
      console.error('Unable to add favorite', error);
      if (error.response?.data) {
        alert('Erreur: ' + JSON.stringify(error.response.data));
      } else {
        alert('Erreur lors de l’ajout aux favoris.');
      }
    }
  };

  const [selectedUni, setSelectedUni] = useState(null);

  const filteredUniversities = universities.filter(uni => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      uni.name.toLowerCase().includes(term) ||
      (typeof uni.city === 'string' ? uni.city : String(uni.city)).toLowerCase().includes(term) ||
      (uni.description && uni.description.toLowerCase().includes(term)) ||
      (uni.filieres && uni.filieres.toLowerCase().includes(term)) ||
      (uni.type_bac_cible && uni.type_bac_cible.toLowerCase().includes(term));

    const matchesCountry = selectedCountry === 'all' || uni.country === selectedCountry;
    const matchesType = selectedType === 'all' || uni.type_etablissement === selectedType;
    return matchesSearch && matchesCountry && matchesType;
  }).sort((a, b) => {
    const nameA = a.name?.toLowerCase() || '';
    const nameB = b.name?.toLowerCase() || '';
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });

  // Get unique countries and types
  const countries = ['all', ...new Set(universities.map(uni => uni.country))];

  return (
    <>
      <div className="dashboard-container">
        {/* Main Content */}
        < main className="content" >
          {/* Page Header */}
          < div className="page-header" >
            <div>
              <h1>Universités</h1>
              <p>Découvrez les meilleures universités pour votre parcours académique</p>
              <p style={{ color: '#94a3b8', marginTop: '0.2rem' }}>Affiche {filteredUniversities.length} / {universities.length} universités</p>
            </div>
            <div className="header-stats">
              <div className="stat-badge">
                <GraduationCap size={20} />
                <span>{universities.length} universités</span>
              </div>
            </div>
          </div >

          {/* Filters */}
          < div className="filters-section" >
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Rechercher une université ou une ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
            >
              {countries.map(country => (
                <option key={country} value={country}>
                  {country === 'all' ? 'Tous les pays' : country}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">Public & Privé</option>
              <option value="Public">Public</option>
              <option value="Privé">Privé</option>
            </select>
          </div >

          {/* Universities Grid */}
          {
            loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Chargement des universités...</p>
              </div>
            ) : filteredUniversities.length === 0 ? (
              <div className="no-results">
                <GraduationCap size={48} />
                <h3>Aucune université trouvée</h3>
                <p>Essayez de modifier vos filtres de recherche</p>
              </div>
            ) : (
              <div className="universities-grid">
                {filteredUniversities.map(uni => (
                  <div key={uni.id} className="university-card">
                    <div className="uni-header">
                      <div className="uni-logo">{uni.logo}</div>
                      <div className="uni-header-right">
                        {uni.type_etablissement && (
                          <span className={`type-etablissement-badge ${(uni.type_etablissement || '').toLowerCase()}`}>
                            {uni.type_etablissement}
                          </span>
                        )}
                        {uni.statut && (
                          <span className={`statut-badge ${(uni.statut || '').toLowerCase()}`}>
                            {uni.statut}
                          </span>
                        )}
                        <div className="uni-rating">
                          <Star size={16} fill="#fbbf24" color="#fbbf24" />
                          <span>{uni.rating}</span>
                        </div>
                      </div>
                    </div>

                    <h3>{uni.name}</h3>

                    <div className="uni-location">
                      <MapPin size={16} />
                      <span>{uni.city}, {uni.country}</span>
                    </div>

                    <p className="uni-description">{uni.description}</p>

                    <div className="uni-stats">
                      {uni.students != null && (
                        <div className="uni-stat">
                          <Users size={16} />
                          <span>{uni.students.toLocaleString()} étudiants</span>
                        </div>
                      )}
                      {uni.programs != null && (
                        <div className="uni-stat">
                          <Award size={16} />
                          <span>{uni.programs} programmes</span>
                        </div>
                      )}
                      {(uni.students == null && uni.programs == null) && (
                        <div className="uni-stat">
                          <Award size={16} />
                          <span>{uni.filieres ? 'Filières disponibles' : uni.description ? 'Formations disponibles' : '-'}</span>
                        </div>
                      )}
                    </div>

                    {uni.type_bac_cible && (
                      <div className="uni-bac-section">
                        <div className="uni-bac-label">Bacs acceptés :</div>
                        <div className="uni-bac-value">{uni.type_bac_cible}</div>
                      </div>
                    )}

                    <div className="uni-footer">
                      <div className="uni-info">
                        {uni.date_fin_inscription ? (
                          <Clock size={14} />
                        ) : (
                          <Calendar size={14} />
                        )}
                        <span>
                          {uni.date_fin_inscription
                            ? `Inscriptions jusqu'au ${uni.date_fin_inscription}`
                            : uni.founded
                              ? `Fondée en ${uni.founded}`
                              : 'Établissement'}
                        </span>
                      </div>
                      <div className="footer-actions" style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn-view" onClick={() => setSelectedUni(uni)}>
                          Voir détails
                          <Globe size={16} />
                        </button>
                        <button
                          className={`btn-view ${favoriteMap[uni.id] ? 'favorited' : ''}`}
                          onClick={() => handleToggleFavorite(uni.id)}
                        >
                          {favoriteMap[uni.id] ? 'Favori' : 'Ajouter favori'}
                          <Star size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </main >

        {/* Modal Détails Université */}
        {
          selectedUni && (
            <div className="modal-overlay" onClick={() => setSelectedUni(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={() => setSelectedUni(null)}>
                  <X size={24} />
                </button>

                <div className="modal-header">
                  <div className="uni-logo-large">{selectedUni.logo}</div>
                  <div>
                    <h2>{selectedUni.name}</h2>
                    <div className="uni-location">
                      <MapPin size={18} />
                      <span>{selectedUni.city}, {selectedUni.country}</span>
                    </div>
                  </div>
                </div>

                <div className="modal-body">
                  <div className="modal-badges">
                    {selectedUni.type_etablissement && (
                      <span className={`type-etablissement-badge ${(selectedUni.type_etablissement || '').toLowerCase()}`}>
                        {selectedUni.type_etablissement}
                      </span>
                    )}
                    {selectedUni.statut && (
                      <span className={`statut-badge ${(selectedUni.statut || '').toLowerCase()}`}>
                        {selectedUni.statut}
                      </span>
                    )}
                  </div>
                  <div className="uni-description-box">
                    <h3>À propos</h3>
                    <p>{selectedUni.description || 'Aucune description.'}</p>
                  </div>

                  <div className="uni-details-grid">
                    {selectedUni.students != null && (
                      <div className="detail-item">
                        <Users size={20} />
                        <div>
                          <strong>Étudiants</strong>
                          <p>{selectedUni.students.toLocaleString()}</p>
                        </div>
                      </div>
                    )}
                    {selectedUni.programs != null && (
                      <div className="detail-item">
                        <Award size={20} />
                        <div>
                          <strong>Filières</strong>
                          <p>{selectedUni.programs}</p>
                        </div>
                      </div>
                    )}
                    <div className="detail-item">
                      <Star size={20} />
                      <div>
                        <strong>{selectedUni.seuil != null ? 'Seuil (note /20)' : 'Note'}</strong>
                        <p>{selectedUni.seuil != null ? selectedUni.seuil : `${selectedUni.rating} / 5`}</p>
                      </div>
                    </div>
                    {selectedUni.date_concours && (
                      <div className="detail-item">
                        <Calendar size={20} />
                        <div>
                          <strong>Date concours</strong>
                          <p>{selectedUni.date_concours}</p>
                        </div>
                      </div>
                    )}
                    {selectedUni.date_debut_inscription && (
                      <div className="detail-item">
                        <Clock size={20} />
                        <div>
                          <strong>Début inscriptions</strong>
                          <p>{selectedUni.date_debut_inscription}</p>
                        </div>
                      </div>
                    )}
                    {selectedUni.date_fin_inscription && (
                      <div className="detail-item">
                        <Clock size={20} />
                        <div>
                          <strong>Fin inscriptions</strong>
                          <p>{selectedUni.date_fin_inscription}</p>
                        </div>
                      </div>
                    )}
                    {selectedUni.founded && (
                      <div className="detail-item">
                        <Calendar size={20} />
                        <div>
                          <strong>Fondation</strong>
                          <p>{selectedUni.founded}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {selectedUni.filieres && (
                    <div className="uni-filieres-box">
                      <h3>Filières proposées</h3>
                      <p>{selectedUni.filieres}</p>
                    </div>
                  )}
                  {selectedUni.type_bac_cible && (
                    <div className="uni-bac-box">
                      <h3>Types de bac acceptés</h3>
                      <p>{selectedUni.type_bac_cible}</p>
                    </div>
                  )}
                  {selectedUni.website && (
                    <>
                      <span>Postuler via ce lien :</span>
                      <div className="uni-website">
                        <Globe size={20} />
                        <a href={selectedUni.website.startsWith('http') ? selectedUni.website : `https://${selectedUni.website}`} target="_blank" rel="noopener noreferrer">
                          {selectedUni.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    </>
                  )}
                </div>

                {/*<div className="modal-actions">
                <button className="btn-apply" onClick={() => alert('Redirection vers le portail d admission...')}>
                  Postuler maintenant
                </button>
              </div>*/}
              </div>
            </div>
          )
        }

        <footer>
          <div className="footer-logo">
            <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <span>AcademiaConnect</span>
          </div>
          <p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p>
        </footer>
      </div >

      <style>{`
        /* Additional Styles */
      .uni-logo-large {
        width: 32px;
        height: 32px;
        background: rgba(59, 130, 246, 0.05);
        border: 1px solid rgba(59, 130, 246, 0.2);
        border-radius: 0.4rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
        margin-bottom: 0.75rem;
      }

      .modal-body {
        padding: 2rem;
        }

      .uni-description-box {
        margin-bottom: 2rem;
        }

      .uni-description-box h3 {
        margin-bottom: 1rem;
      color: #3b82f6;
        }

      .uni-header-right {
        display: flex;
      align-items: center;
      gap: 0.5rem;
        }

      .statut-badge {
        padding: 0.35rem 0.65rem;
      border-radius: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
        }

      .statut-badge.ouvert {
        background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
        }

      .statut-badge.fermé {
        background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.3);
        }

      .modal-badges {
        display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
        }

      .type-etablissement-badge {
        padding: 0.35rem 0.65rem;
      border-radius: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
        }

      .type-etablissement-badge.public {
        background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
      border: 1px solid rgba(59, 130, 246, 0.3);
        }

      .type-etablissement-badge.privé {
        background: rgba(168, 85, 247, 0.15);
      color: #a855f7;
      border: 1px solid rgba(168, 85, 247, 0.3);
        }

      .uni-filieres-box, .uni-bac-box {
        margin-bottom: 1.5rem;
        }

      .uni-filieres-box h3, .uni-bac-box h3 {
        margin-bottom: 0.5rem;
      color: #3b82f6;
      font-size: 0.95rem;
        }

      .uni-filieres-box p, .uni-bac-box p {
        color: #94a3b8;
      font-size: 0.9rem;
      line-height: 1.5;
        }

      .uni-details-grid {
        display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
        }

      .detail-item {
        display: flex;
      align-items: center;
      gap: 1rem;
      background: rgba(30, 41, 59, 0.5);
      padding: 1rem;
      border-radius: 0.75rem;
      border: 1px solid rgba(51, 65, 85, 0.5);
        }

      .detail-item svg {
        color: #3b82f6;
        }

      .detail-item strong {
        display: block;
      font-size: 0.8rem;
      color: #94a3b8;
        }

      .uni-website {
        display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #3b82f6;
      text-decoration: none;
      font-weight: 600;
        }

      .uni-website a {
        color: inherit;
      text-decoration: none;
        }

      .btn-apply {
        width: 100%;
      padding: 1rem;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 0.75rem;
      color: white;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s;
        }

      .btn-apply:hover {
        transform: scale(1.02);
      box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
        }

      .modal-overlay {
        position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(10px);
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
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      position: relative;
        }

      .modal-close {
        position: absolute;
      top: 1.5rem;
      right: 1.5rem;
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
        }

      .modal-header {
        padding: 2rem;
      border-bottom: 1px solid rgba(51, 65, 85, 0.5);
      display: flex;
      gap: 1.5rem;
      align-items: center;
        }

      * {
        margin: 0;
      padding: 0;
      box-sizing: border-box;
        }

      .dashboard-container {
        min-height: 100vh;
      background: #0f172a;
      color: white;
        }

      /* Navbar - Same as Dashboard */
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
        font-size: 1.1rem;
        font-weight: bold;
        color: #3b82f6;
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
      margin-right: 15px;
      gap: 0.5rem;
      padding: 0.65rem 1rem;
      color: #94a3b8;
      text-decoration: none;
      border-radius: 0.75rem;
      transition: all 0.2s;
      font-size: 0.95rem;
        }

      .nav-link:hover:not(.disabled) {
        background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
        }

      .nav-link.active {
        background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
        }

      .nav-link.disabled {
        opacity: 0.5;
      cursor: not-allowed;
        }

      .badge {
        font-size: 0.7rem;
      padding: 0.2rem 0.5rem;
      background: rgba(251, 191, 36, 0.2);
      color: #fbbf24;
      border-radius: 0.5rem;
      margin-left: 0.25rem;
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
        color: #a78bfa;
      background: rgba(167, 139, 250, 0.1);
      border: 1px solid rgba(167, 139, 250, 0.3);
        }

      .nav-action.special:hover {
        background: rgba(167, 139, 250, 0.2);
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

      /* Content */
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
      font-size: 1rem;
        }

      .header-stats {
        display: flex;
      gap: 1rem;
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

      /* Filters */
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
      transition: all 0.2s;
        }

      .filter-select:focus {
        border-color: #3b82f6;
        }

      /* Universities Grid */
      .universities-grid {
        display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
        }

      .university-card {
        background: rgba(30, 41, 59, 0.5);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(51, 65, 85, 0.5);
      border-radius: 1rem;
      padding: 1.75rem;
      transition: all 0.3s;
        }

      .university-card:hover {
        transform: translateY(-4px);
      border-color: #3b82f6;
      box-shadow: 0 10px 30px rgba(59, 130, 246, 0.2);
        }

      .uni-header {
        display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
        }

      .uni-logo {
        width: 24px;
        height: 24px;
        background: rgba(59, 130, 246, 0.05);
        border: 1px solid rgba(59, 130, 246, 0.2);
        border-radius: 0.3rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.7rem;
      }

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

      .uni-rating {
        display: flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.75rem;
      background: rgba(251, 191, 36, 0.1);
      border-radius: 0.5rem;
      color: #fbbf24;
      font-weight: 600;
        }

      .university-card h3 {
        font-size: 1.25rem;
      margin-bottom: 0.75rem;
      color: white;
        }

      .uni-location {
        display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #94a3b8;
      margin-bottom: 1rem;
      font-size: 0.9rem;
        }

      .uni-description {
        color: #94a3b8;
      font-size: 0.9rem;
      line-height: 1.5;
      margin-bottom: 1.25rem;
        }

      .uni-bac-section {
        padding: 0.75rem 0;
        border-top: 1px solid rgba(51, 65, 85, 0.5);
        border-bottom: 1px solid rgba(51, 65, 85, 0.5);
        margin-bottom: 1rem;
        }

      .uni-bac-label {
        font-size: 0.75rem;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.25rem;
        }

      .uni-bac-value {
        font-size: 0.85rem;
        color: #e2e8f0;
        line-height: 1.4;
        }

      .uni-stats {
        display: flex;
      gap: 1.5rem;
      padding: 1rem 0;
      border-top: 1px solid rgba(51, 65, 85, 0.5);
      border-bottom: 1px solid rgba(51, 65, 85, 0.5);
      margin-bottom: 1rem;
        }

      .uni-stat {
        display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #94a3b8;
      font-size: 0.85rem;
        }

      .uni-stat svg {
        color: #3b82f6;
        }

      .uni-footer {
        display: flex;
      justify-content: space-between;
      align-items: center;
        }

      .uni-info {
        display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #64748b;
      font-size: 0.85rem;
        }

      .btn-view {
        display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 0.75rem;
      color: white;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.9rem;
        }

      .btn-view:hover {
        transform: scale(1.05);
      box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

      /* Loading */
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
        to {transform: rotate(360deg); }
        }

      /* No Results */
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

      /* Responsive */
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

      .mobile-link:hover:not(.disabled) {
        background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
          }

      .mobile-link.active {
        background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
          }

      .mobile-link.disabled {
        opacity: 0.5;
      cursor: not-allowed;
          }

      .mobile-link.special {
        color: #a78bfa;
      background: rgba(167, 139, 250, 0.1);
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

      .universities-grid {
        grid-template-columns: 1fr;
          }

      .filters-section {
        flex-direction: column;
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

export default UniversitiesPage;