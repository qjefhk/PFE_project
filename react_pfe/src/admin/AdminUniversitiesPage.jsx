import React, { useState, useEffect } from 'react';
import { GraduationCap, Trash2, Search, Edit, Plus, MapPin, Calendar, Save, Clock, X } from 'lucide-react';
import api from '../api/axios';
import './admin.css';

// Mappe la réponse API vers le format attendu par l'UI (id_ecole, nom_ecole, villes, etc.)
const apiToUi = (u) => {
  const relatedFilieres = Array.isArray(u.filieres_obj) && u.filieres_obj.length
    ? u.filieres_obj.map((f) => f.name).join(', ')
    : '';

  return {
    id_ecole: u.id,
    nom_ecole: u.nom,
    pays: u.pays || 'Maroc',
    villes: u.ville || '',
    type_etablissement: u.type_etablissement || 'Public',
    description: u.description || '',
    site_web: u.site_web || '',
    seuils: u.seuil ?? '',
    date_concours: u.date_concours || '',
    date_debut_inscription: u.date_debut_inscription || '',
    date_fin_inscription: u.date_fin_inscription || '',
    filieres: relatedFilieres || u.filieres || '',
    type_bac_cible: u.type_bac_cible || '',
    statut_inscription: u.statut || 'Ouvert'
  };
};

const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const AdminUniversitiesPage = () => {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUniversity, setSelectedUniversity] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({
    nom_ecole: '',
    pays: 'Maroc',
    villes: '',
    type_etablissement: 'Public',
    description: '',
    site_web: '',
    seuils: '',
    date_concours: '',
    date_debut_inscription: '',
    date_fin_inscription: '',
    filieres: '',
    type_bac_cible: '',
    statut_inscription: 'Ouvert'
  });

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    console.log('Fetching universities...');
    try {
      setLoading(true);
      let url = 'universites/';
      let allUniversities = [];

      while (url) {
        const { data } = await api.get(url);
        console.log('Universities data received:', data);

        const pageUniversities = Array.isArray(data) ? data : (data?.results || []);
        if (!Array.isArray(pageUniversities)) {
          break;
        }

        allUniversities = allUniversities.concat(pageUniversities);
        url = data?.next || null;
      }

      const mappedArr = allUniversities;
      setUniversities(mappedArr.map(apiToUi));
    } catch (error) {
      console.error('Error fetching universities:', error);
      setUniversities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setModalMode('create');
    setSubmitError('');
    setFormData({
      nom_ecole: '',
      pays: 'Maroc',
      villes: '',
      type_etablissement: 'Public',
      description: '',
      site_web: '',
      seuils: '',
      date_concours: '',
      date_debut_inscription: '',
      date_fin_inscription: '',
      filieres: '',
      type_bac_cible: '',
      statut_inscription: 'Ouvert'
    });
    setShowModal(true);
  };

  const handleEdit = (ecole) => {
    setModalMode('edit');
    setSelectedUniversity(ecole);
    setSubmitError('');
    setFormData({
      nom_ecole: ecole.nom_ecole || '',
      pays: ecole.pays || 'Maroc',
      villes: ecole.villes || '',
      type_etablissement: ecole.type_etablissement || 'Public',
      description: ecole.description || '',
      site_web: ecole.site_web || '',
      seuils: ecole.seuils ?? '',
      date_concours: ecole.date_concours || '',
      date_debut_inscription: ecole.date_debut_inscription || '',
      date_fin_inscription: ecole.date_fin_inscription || '',
      filieres: ecole.filieres || '',
      type_bac_cible: ecole.type_bac_cible || '',
      statut_inscription: ecole.statut_inscription || 'Ouvert'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const payload = {
      nom: formData.nom_ecole,
      pays: formData.pays || 'Maroc',
      ville: formData.villes,
      type_etablissement: formData.type_etablissement || 'Public',
      description: formData.description || '',
      site_web: normalizeUrl(formData.site_web),
      seuil: formData.seuils ? parseFloat(formData.seuils) : null,
      date_concours: formData.date_concours || null,
      date_debut_inscription: formData.date_debut_inscription || null,
      date_fin_inscription: formData.date_fin_inscription || null,
      filieres: formData.filieres || '',
      type_bac_cible: formData.type_bac_cible || '',
      statut: formData.statut_inscription || 'Ouvert'
    };
    try {
      if (modalMode === 'create') {
        await api.post('universites/', payload);
        alert('École ajoutée avec succès !');
      } else {
        await api.patch(`universites/${selectedUniversity.id_ecole}/`, payload);
        alert('École modifiée avec succès !');
      }
      setShowModal(false);
      fetchUniversities();
    } catch (error) {
      const msg = error.response?.data || error.message;
      setSubmitError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    }
  };

  const handleDelete = async (id_ecole) => {
    try {
      await api.delete(`universites/${id_ecole}/`);
      setUniversities(universities.filter(u => u.id_ecole !== id_ecole));
      setDeleteConfirm(null);
      alert('École supprimée avec succès !');
    } catch (error) {
      alert('Erreur lors de la suppression: ' + (error.response?.data?.detail || error.message));
    }
  };

  // Mise à jour du filtrage sécurisée
  const filteredUniversities = universities.filter(uni =>
    (uni.nom_ecole || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (uni.villes || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      <main className="content">
          <div className="page-header">
            <div>
              <h1>Gestion des Écoles</h1>
              <p>Configurez les seuils et les dates des concours</p>
            </div>
            <button className="btn-create" onClick={handleCreate}>
              <Plus size={20} />
              Ajouter une école
            </button>
          </div>

          <div className="search-section">
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Rechercher par nom ou ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="stat-badge">
              <GraduationCap size={20} />
              <span>{universities.length} établissements</span>
            </div>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Chargement...</p>
            </div>
          ) : filteredUniversities.length === 0 ? (
            <div className="no-results">
              <GraduationCap size={48} />
              <h3>Aucune école trouvée</h3>
              <p>Essayez de modifier vos filtres de recherche ou ajoutez une nouvelle école.</p>
            </div>
          ) : (
            <div className="universities-grid">
              {filteredUniversities.map(uni => (
                <div key={uni.id_ecole} className="uni-card">
                  <div className="uni-header">
                    <div className={`status-badge ${uni.statut_inscription.toLowerCase()}`}>
                      {uni.statut_inscription}
                    </div>
                    <div className="uni-rating">
                      🎯 Seuil: <strong>{uni.seuils}</strong>
                    </div>
                  </div>

                  <h3>{uni.nom_ecole}</h3>
                  {uni.type_etablissement && (
                    <span className={`type-etablissement-badge ${(uni.type_etablissement || '').toLowerCase()}`}>
                      {uni.type_etablissement}
                    </span>
                  )}

                  <div className="uni-location">
                    <MapPin size={16} />
                    <span>{uni.villes}{uni.pays ? `, ${uni.pays}` : ''}</span>
                  </div>

                  <div className="uni-description">
                    <p><strong>Bacs:</strong> {uni.type_bac_cible}</p>
                    <p className="filiere-text">{uni.filieres}</p>
                  </div>

                  <div className="uni-stats">
                    <div className="stat" title="Date Concours">
                      <Calendar size={16} />
                      <span>{uni.date_concours}</span>
                    </div>
                    <div className="stat" title="Date Limite">
                      <Clock size={16} />
                      <span>Fin: {uni.date_fin_inscription}</span>
                    </div>
                  </div>

                  <div className="uni-actions">
                    <button className="btn-edit" onClick={() => handleEdit(uni)}>
                      <Edit size={16} />
                      Modifier
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(uni.id_ecole)}>
                      <Trash2 size={16} />
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-form" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{modalMode === 'create' ? 'Ajouter une École' : 'Modifier l\'École'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {submitError && <div className="form-error" style={{ color: '#ef4444', marginBottom: '1rem' }}>{submitError}</div>}
                <div className="form-grid">
                  <div className="form-group">
                    <label>Nom de l'école *</label>
                    <input
                      type="text"
                      value={formData.nom_ecole}
                      onChange={(e) => setFormData({ ...formData, nom_ecole: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Pays</label>
                    <input
                      type="text"
                      placeholder="Ex: Maroc, France, Tunisie"
                      value={formData.pays}
                      onChange={(e) => setFormData({ ...formData, pays: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Villes *</label>
                    <input
                      type="text"
                      value={formData.villes}
                      onChange={(e) => setFormData({ ...formData, villes: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Type d'établissement</label>
                    <select
                      value={formData.type_etablissement}
                      onChange={(e) => setFormData({ ...formData, type_etablissement: e.target.value })}
                    >
                      <option value="Public">Public</option>
                      <option value="Privé">Privé</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label>Description</label>
                    <textarea
                      rows="2"
                      placeholder="Courte description de l'établissement"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Site web</label>
                    <input
                      type="text"
                      placeholder="www.exemple.ma"
                      value={formData.site_web}
                      onChange={(e) => setFormData({ ...formData, site_web: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Seuil (Note)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.seuils}
                      onChange={(e) => setFormData({ ...formData, seuils: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Statut</label>
                    <select
                      value={formData.statut_inscription}
                      onChange={(e) => setFormData({ ...formData, statut_inscription: e.target.value })}
                    >
                      <option value="Ouvert">Ouvert</option>
                      <option value="Fermé">Fermé</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Date Début Inscription</label>
                    <input
                      type="date"
                      value={formData.date_debut_inscription}
                      onChange={(e) => setFormData({ ...formData, date_debut_inscription: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Date Fin Inscription</label>
                    <input
                      type="date"
                      value={formData.date_fin_inscription}
                      onChange={(e) => setFormData({ ...formData, date_fin_inscription: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Date du Concours</label>
                    <input
                      type="date"
                      value={formData.date_concours}
                      onChange={(e) => setFormData({ ...formData, date_concours: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Type de Bac</label>
                    <input
                      type="text"
                      placeholder="Ex: PC, SM, Eco"
                      value={formData.type_bac_cible}
                      onChange={(e) => setFormData({ ...formData, type_bac_cible: e.target.value })}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Filières</label>
                    <textarea
                      rows="2"
                      value={formData.filieres}
                      onChange={(e) => setFormData({ ...formData, filieres: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                    Annuler
                  </button>
                  <button type="submit" className="btn-save">
                    <Save size={18} />
                    {modalMode === 'create' ? 'Ajouter' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <div className="modal-confirm" onClick={(e) => e.stopPropagation()}>
              <div className="confirm-icon"><Trash2 size={48} /></div>
              <h2>Confirmer la suppression</h2>
              <p>Voulez-vous supprimer <strong>{deleteConfirm.nom_ecole}</strong> ?</p>
              <div className="confirm-actions">
                <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Annuler</button>
                <button className="btn-confirm-delete" onClick={() => handleDelete(deleteConfirm.id_ecole)}>
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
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

export default AdminUniversitiesPage;
