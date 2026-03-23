import React, { useState, useEffect } from 'react';
import { Trash2, Search, FileText, Briefcase, BookOpen, AlertCircle, Eye, X, Edit, Save, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import './admin.css';

const AdminContentPage = () => {
    const [activeTab, setActiveTab] = useState('offers');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});

    const [offers, setOffers] = useState([]);
    const [conseils, setConseils] = useState([]);
    const [candidatures, setCandidatures] = useState([]);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [offersRes, conseilsRes, candidaturesRes] = await Promise.all([
                api.get('offres/'),
                api.get('conseils/'),
                api.get('candidatures/')
            ]);
            // Handle both paginated and non-paginated responses
            const extractData = (res) => Array.isArray(res.data) ? res.data : (res.data.results || []);
            setOffers(extractData(offersRes));
            setConseils(extractData(conseilsRes));
            setCandidatures(extractData(candidaturesRes));
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleView = (item) => {
        setSelectedItem(item);
        setEditMode(false);
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setSelectedItem(item);
        setEditData({ ...item });
        setEditMode(true);
        setShowModal(true);
    };

    const handleUpdate = async () => {
        try {
            let endpoint = '';
            if (activeTab === 'offers') {
                endpoint = `offres/${selectedItem.id}/`;
                await api.patch(endpoint, {
                    titre: editData.titre,
                    offer_type: editData.offer_type,
                    description: editData.description,
                    competences: editData.competences,
                    localisation: editData.localisation,
                    statut: editData.statut
                });
                setOffers(offers.map(o => o.id === selectedItem.id ? { ...o, ...editData } : o));
            } else if (activeTab === 'conseils') {
                endpoint = `conseils/${selectedItem.id}/`;
                await api.patch(endpoint, {
                    titre: editData.titre,
                    contenu: editData.contenu,
                    categorie: editData.categorie
                });
                setConseils(conseils.map(c => c.id === selectedItem.id ? { ...c, ...editData } : c));
            } else if (activeTab === 'candidatures') {
                endpoint = `candidatures/${selectedItem.id}/`;
                await api.patch(endpoint, {
                    statut: editData.statut
                });
                setCandidatures(candidatures.map(c => c.id === selectedItem.id ? { ...c, statut: editData.statut } : c));
            }
            setShowModal(false);
            setEditMode(false);
            alert('Modifications enregistrées avec succès');
        } catch (error) {
            console.error('Error updating:', error);
            alert('Erreur lors de la modification: ' + (error.response?.data?.detail || error.message));
        }
    };

    const handleDelete = async (type, id) => {
        try {
            let endpoint = '';
            if (type === 'offers') endpoint = `offres/${id}/`;
            else if (type === 'conseils') endpoint = `conseils/${id}/`;
            else if (type === 'candidatures') endpoint = `candidatures/${id}/`;

            await api.delete(endpoint);

            if (type === 'offers') {
                setOffers(offers.filter(item => item.id !== id));
            } else if (type === 'conseils') {
                setConseils(conseils.filter(item => item.id !== id));
            } else if (type === 'candidatures') {
                setCandidatures(candidatures.filter(item => item.id !== id));
            }

            setDeleteConfirm(null);
            alert('Élément supprimé avec succès');
        } catch (error) {
            console.error('Error deleting:', error);
            alert('Erreur lors de la suppression: ' + (error.response?.data?.detail || error.message));
        }
    };

    const getCurrentList = () => {
        let list = [];
        if (activeTab === 'offers') list = offers;
        else if (activeTab === 'conseils') list = conseils;
        else if (activeTab === 'candidatures') list = candidatures;

        return list.filter(item => {
            const searchFields = [
                item.titre || '',
                item.description || '',
                item.contenu || '',
                item.recruteur?.email || '',
                item.auteur?.email || '',
                item.chercheur?.email || '',
                item.offre?.titre || '',
                item.prenom || '',
                item.nom || ''
            ].join(' ').toLowerCase();
            return searchFields.includes(searchTerm.toLowerCase());
        });
    };

    const filteredList = getCurrentList();

    const getStatusBadge = (statut) => {
        const colors = {
            'Ouvert': { bg: 'rgba(16, 185, 129, 0.2)', color: '#10b981' },
            'Fermé': { bg: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' },
            'En attente': { bg: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' },
            'Entretien': { bg: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6' },
            'Accepté': { bg: 'rgba(16, 185, 129, 0.2)', color: '#10b981' },
            'Refusé': { bg: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' },
        };
        const style = colors[statut] || { bg: 'rgba(148, 163, 184, 0.2)', color: '#94a3b8' };
        return (
            <span className="status-badge" style={{ background: style.bg, color: style.color }}>
                {statut || 'N/A'}
            </span>
        );
    };

    return (
        <div className="dashboard-container">
            <main className="content">
                <div className="page-header">
                    <div>
                        <h1>Modération du Contenu</h1>
                        <p>Gérez les offres, conseils et candidatures de la plateforme</p>
                    </div>
                    <div className="header-stats">
                        <div className="stat-pill offers" onClick={() => setActiveTab('offers')} style={{ cursor: 'pointer' }}>
                            <Briefcase size={16} />
                            <span>{offers.length} offres</span>
                        </div>
                        <div className="stat-pill conseils" onClick={() => setActiveTab('conseils')} style={{ cursor: 'pointer' }}>
                            <BookOpen size={16} />
                            <span>{conseils.length} conseils</span>
                        </div>
                        <div className="stat-pill candidatures" onClick={() => setActiveTab('candidatures')} style={{ cursor: 'pointer' }}>
                            <FileText size={16} />
                            <span>{candidatures.length} candidatures</span>
                        </div>
                        <button 
                            className="btn-refresh" 
                            onClick={fetchData} 
                            disabled={loading}
                            style={{ 
                                background: 'rgba(59, 130, 246, 0.1)', 
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                color: '#3b82f6',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.5rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Rafraîchir
                        </button>
                    </div>
                </div>

                {/* Tab Buttons */}
                <div className="tab-buttons">
                    <button 
                        className={`tab-btn ${activeTab === 'offers' ? 'active' : ''}`}
                        onClick={() => setActiveTab('offers')}
                    >
                        <Briefcase size={18} /> Offres
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'conseils' ? 'active' : ''}`}
                        onClick={() => setActiveTab('conseils')}
                    >
                        <BookOpen size={18} /> Conseils
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'candidatures' ? 'active' : ''}`}
                        onClick={() => setActiveTab('candidatures')}
                    >
                        <FileText size={18} /> Candidatures
                    </button>
                </div>

                <div className="search-section">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder={`Rechercher dans ${activeTab}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="loading">
                        <div className="spinner"></div>
                        <p>Chargement des données...</p>
                    </div>
                ) : filteredList.length === 0 ? (
                    <div className="no-results">
                        <FileText size={48} />
                        <h3>Aucun contenu trouvé</h3>
                        <p>Aucun élément ne correspond à votre recherche</p>
                    </div>
                ) : (
                    <div className="content-table-wrapper">
                        <table className="content-table">
                            <thead>
                                <tr>
                                    {activeTab === 'offers' && (
                                        <>
                                            <th>Titre</th>
                                            <th>Type</th>
                                            <th>Recruteur</th>
                                            <th>Statut</th>
                                            <th>Actions</th>
                                        </>
                                    )}
                                    {activeTab === 'conseils' && (
                                        <>
                                            <th>Titre</th>
                                            <th>Catégorie</th>
                                            <th>Auteur</th>
                                            <th>Actions</th>
                                        </>
                                    )}
                                    {activeTab === 'candidatures' && (
                                        <>
                                            <th>Offre</th>
                                            <th>Candidat</th>
                                            <th>Statut</th>
                                            <th>Actions</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {activeTab === 'offers' && filteredList.map(item => (
                                    <tr key={item.id}>
                                        <td className="item-title">
                                            <Briefcase size={16} className="type-icon" />
                                            {item.titre}
                                        </td>
                                        <td>{item.offer_type || '-'}</td>
                                        <td>{item.recruteur_email || item.recruteur?.email || 'Inconnu'}</td>
                                        <td>{getStatusBadge(item.statut)}</td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="btn-view" onClick={() => handleView(item)} title="Voir détails">
                                                    <Eye size={16} />
                                                </button>
                                                <button className="btn-edit" onClick={() => handleEdit(item)} title="Modifier">
                                                    <Edit size={16} />
                                                </button>
                                                <button className="btn-delete-icon" onClick={() => setDeleteConfirm({ type: 'offers', id: item.id, title: item.titre })} title="Supprimer">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {activeTab === 'conseils' && filteredList.map(item => (
                                    <tr key={item.id}>
                                        <td className="item-title">
                                            <BookOpen size={16} className="type-icon" />
                                            {item.titre}
                                        </td>
                                        <td>
                                            <span className="category-badge">{item.categorie || 'Général'}</span>
                                        </td>
                                        <td>{item.auteur_email || item.auteur?.email || item.auteur_prenom + ' ' + item.auteur_nom || 'Anonyme'}</td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="btn-view" onClick={() => handleView(item)} title="Voir détails">
                                                    <Eye size={16} />
                                                </button>
                                                <button className="btn-edit" onClick={() => handleEdit(item)} title="Modifier">
                                                    <Edit size={16} />
                                                </button>
                                                <button className="btn-delete-icon" onClick={() => setDeleteConfirm({ type: 'conseils', id: item.id, title: item.titre })} title="Supprimer">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {activeTab === 'candidatures' && filteredList.map(item => (
                                    <tr key={item.id}>
                                        <td className="item-title">
                                            <FileText size={16} className="type-icon" />
                                            {item.offre_titre || item.offre?.titre || `Offre #${item.offre}`}
                                        </td>
                                        <td>{item.chercheur_email || item.chercheur?.email || item.prenom + ' ' + item.nom || 'Inconnu'}</td>
                                        <td>{getStatusBadge(item.statut)}</td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="btn-view" onClick={() => handleView(item)} title="Voir détails">
                                                    <Eye size={16} />
                                                </button>
                                                <button className="btn-edit" onClick={() => handleEdit(item)} title="Modifier le statut">
                                                    <Edit size={16} />
                                                </button>
                                                <button className="btn-delete-icon" onClick={() => setDeleteConfirm({ type: 'candidatures', id: item.id, title: `Candidature #${item.id}` })} title="Supprimer">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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

            {/* Modal de visualisation et édition */}
            {showModal && selectedItem && (
                <div className="modal-overlay" onClick={() => { setShowModal(false); setEditMode(false); }}>
                    <div className="modal-view" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editMode ? 'Modifier' : 'Détails'}</h2>
                            <button className="close-btn" onClick={() => { setShowModal(false); setEditMode(false); }}>
                                <X size={24} />
                            </button>
                        </div>
                        <div className="modal-body">
                            {activeTab === 'offers' && !editMode && (
                                <>
                                    <div className="detail-row"><label>Titre</label><p>{selectedItem.titre}</p></div>
                                    <div className="detail-row"><label>Type</label><p>{selectedItem.offer_type || 'N/A'}</p></div>
                                    <div className="detail-row"><label>Description</label><p>{selectedItem.description || 'Aucune description'}</p></div>
                                    <div className="detail-row"><label>Compétences</label><p>{selectedItem.competences || 'Non spécifiées'}</p></div>
                                    <div className="detail-row"><label>Localisation</label><p>{selectedItem.localisation || 'Non spécifiée'}</p></div>
                                    <div className="detail-row"><label>Statut</label><p>{getStatusBadge(selectedItem.statut)}</p></div>
                                </>
                            )}
                            {activeTab === 'offers' && editMode && (
                                <>
                                    <div className="form-group">
                                        <label>Titre</label>
                                        <input type="text" value={editData.titre || ''} onChange={(e) => setEditData({ ...editData, titre: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Type d'offre</label>
                                        <select value={editData.offer_type || ''} onChange={(e) => setEditData({ ...editData, offer_type: e.target.value })}>
                                            <option value="PhD">Doctorat</option>
                                            <option value="PostDoc">Post-Doc</option>
                                            <option value="CDI">CDI</option>
                                            <option value="CDD">CDD</option>
                                            <option value="Internship">Stage</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Description</label>
                                        <textarea value={editData.description || ''} onChange={(e) => setEditData({ ...editData, description: e.target.value })} rows={3} />
                                    </div>
                                    <div className="form-group">
                                        <label>Compétences</label>
                                        <input type="text" value={editData.competences || ''} onChange={(e) => setEditData({ ...editData, competences: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Localisation</label>
                                        <input type="text" value={editData.localisation || ''} onChange={(e) => setEditData({ ...editData, localisation: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Statut</label>
                                        <select value={editData.statut || ''} onChange={(e) => setEditData({ ...editData, statut: e.target.value })}>
                                            <option value="Ouvert">Ouvert</option>
                                            <option value="Fermé">Fermé</option>
                                        </select>
                                    </div>
                                </>
                            )}
                            {activeTab === 'conseils' && !editMode && (
                                <>
                                    <div className="detail-row"><label>Titre</label><p>{selectedItem.titre}</p></div>
                                    <div className="detail-row"><label>Catégorie</label><p>{selectedItem.categorie || 'Général'}</p></div>
                                    <div className="detail-row"><label>Contenu</label><p className="content-preview">{selectedItem.contenu || 'Aucun contenu'}</p></div>
                                </>
                            )}
                            {activeTab === 'conseils' && editMode && (
                                <>
                                    <div className="form-group">
                                        <label>Titre</label>
                                        <input type="text" value={editData.titre || ''} onChange={(e) => setEditData({ ...editData, titre: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Catégorie</label>
                                        <input type="text" value={editData.categorie || ''} onChange={(e) => setEditData({ ...editData, categorie: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>Contenu</label>
                                        <textarea value={editData.contenu || ''} onChange={(e) => setEditData({ ...editData, contenu: e.target.value })} rows={5} />
                                    </div>
                                </>
                            )}
                            {activeTab === 'candidatures' && !editMode && (
                                <>
                                    <div className="detail-row"><label>Offre</label><p>{selectedItem.offre_titre || selectedItem.offre?.titre || `Offre #${selectedItem.offre}`}</p></div>
                                    <div className="detail-row"><label>Candidat</label><p>{selectedItem.prenom} {selectedItem.nom}</p></div>
                                    <div className="detail-row"><label>Email</label><p>{selectedItem.chercheur_email || selectedItem.chercheur?.email || 'N/A'}</p></div>
                                    <div className="detail-row"><label>Statut</label><p>{getStatusBadge(selectedItem.statut)}</p></div>
                                    <div className="detail-row"><label>Lettre de motivation</label><p className="content-preview">{selectedItem.lettre_motivation || 'Aucune lettre'}</p></div>
                                </>
                            )}
                            {activeTab === 'candidatures' && editMode && (
                                <>
                                    <div className="detail-row"><label>Offre</label><p>{selectedItem.offre_titre || selectedItem.offre?.titre || `Offre #${selectedItem.offre}`}</p></div>
                                    <div className="detail-row"><label>Candidat</label><p>{selectedItem.prenom} {selectedItem.nom}</p></div>
                                    <div className="form-group">
                                        <label>Statut</label>
                                        <select value={editData.statut || ''} onChange={(e) => setEditData({ ...editData, statut: e.target.value })}>
                                            <option value="En attente">En attente</option>
                                            <option value="Entretien">Entretien</option>
                                            <option value="Accepté">Accepté</option>
                                            <option value="Refusé">Refusé</option>
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>
                        {editMode ? (
                            <div className="modal-actions">
                                <button className="btn-cancel" onClick={() => { setShowModal(false); setEditMode(false); }}>Annuler</button>
                                <button className="btn-save" onClick={handleUpdate}><Save size={18} /> Enregistrer</button>
                            </div>
                        ) : (
                            <div className="modal-actions">
                                <button className="btn-cancel" onClick={() => setShowModal(false)}>Fermer</button>
                                <button className="btn-edit" onClick={() => handleEdit(selectedItem)}><Edit size={18} /> Modifier</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal de confirmation de suppression */}
            {deleteConfirm && (
                <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
                    <div className="modal-confirm" onClick={(e) => e.stopPropagation()}>
                        <div className="confirm-icon warning">
                            <AlertCircle size={48} />
                        </div>
                        <h2>Confirmer la suppression</h2>
                        <p>Êtes-vous sûr de vouloir supprimer <strong>{deleteConfirm.title}</strong> ?</p>
                        <p className="warning-text">Cette action est irréversible.</p>
                        <div className="confirm-actions">
                            <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Annuler</button>
                            <button className="btn-confirm-delete" onClick={() => handleDelete(deleteConfirm.type, deleteConfirm.id)}>
                                <Trash2 size={18} />
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminContentPage;
