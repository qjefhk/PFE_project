import React, { useState, useEffect } from 'react';
import { Users, Trash2, Search, Mail, AlertCircle, Plus, Edit, Save, X, Eye, UserCheck, UserX, GraduationCap, Briefcase, Shield, Microscope, Calendar, Phone, MapPin, Activity } from 'lucide-react';
import api from '../api/axios';
import './admin.css';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [userToDelete, setUserToDelete] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [viewUser, setViewUser] = useState(null);

  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    type: 'etudiant',
    telephone: '',
    localisation: '',
    password: ''
  });

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('utilisateurs/');
      // Handle both paginated and non-paginated responses
      const usersList = Array.isArray(data) ? data : (data.results || []);
      setUsers(usersList);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  // Calculate statistics
  const stats = {
    total: users.length,
    etudiants: users.filter(u => u.type === 'etudiant').length,
    chercheurs: users.filter(u => u.type === 'chercheur').length,
    recruteurs: users.filter(u => u.type === 'recruteur').length,
    admins: users.filter(u => u.type === 'admin').length,
  };

  const handleCreate = () => {
    setModalMode('create');
    setSubmitError('');
    setFormData({ email: '', first_name: '', last_name: '', type: 'etudiant', telephone: '', localisation: '', password: '' });
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setSubmitError('');
    setFormData({
      email: user.email || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      type: user.type || 'etudiant',
      telephone: user.telephone || '',
      localisation: user.localisation || '',
      password: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const payload = {
      email: formData.email,
      first_name: formData.first_name,
      last_name: formData.last_name,
      type: formData.type,
      telephone: formData.telephone || null,
      localisation: formData.localisation || null
    };
    if (formData.password) payload.password = formData.password;
    try {
      if (modalMode === 'create') {
        await api.post('utilisateurs/', payload);
        alert('Utilisateur ajouté avec succès !');
      } else {
        await api.patch(`utilisateurs/${selectedUser.id}/`, payload);
        alert('Utilisateur modifié avec succès !');
      }
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      const msg = error.response?.data || error.message;
      setSubmitError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`utilisateurs/${userId}/`);
      setUsers(prev => prev.filter(u => u.id !== userId));
      setUserToDelete(null);
      alert('Utilisateur supprimé avec succès');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Erreur lors de la suppression: ' + (error.response?.data?.detail || error.message));
    }
  };

  const filteredUsers = users.filter(user => {
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = selectedRole === 'all' || user.type === selectedRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'etudiant': return '#3b82f6';
      case 'chercheur': return '#10b981';
      case 'recruteur': return '#f59e0b';
      case 'admin': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'etudiant': return 'Étudiant';
      case 'chercheur': return 'Chercheur';
      case 'recruteur': return 'Recruteur';
      case 'admin': return 'Admin';
      default: return role;
    }
  };

  return (
    <div className="dashboard-container">
      <main className="content">
        <div className="page-header">
          <div>
            <h1>Gestion des Utilisateurs</h1>
            <p>Gérer tous les utilisateurs de la plateforme AcademiaConnect</p>
          </div>
          <div className="header-actions">
            <button className="btn-create" onClick={handleCreate}><Plus size={20} />Ajouter un utilisateur</button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card" onClick={() => setSelectedRole('all')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon users">
              <Users size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : stats.total}</h3>
              <p>Total Utilisateurs</p>
            </div>
          </div>

          <div className="stat-card" onClick={() => setSelectedRole('etudiant')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon universities">
              <GraduationCap size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : stats.etudiants}</h3>
              <p>Étudiants</p>
            </div>
          </div>

          <div className="stat-card" onClick={() => setSelectedRole('chercheur')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon candidatures">
              <Microscope size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : stats.chercheurs}</h3>
              <p>Chercheurs</p>
            </div>
          </div>

          <div className="stat-card" onClick={() => setSelectedRole('recruteur')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon offers">
              <Briefcase size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : stats.recruteurs}</h3>
              <p>Recruteurs</p>
            </div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box"><Search size={20} />
            <input type="text" placeholder="Rechercher par nom ou email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="filter-select" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
            <option value="all">Tous les rôles</option>
            <option value="etudiant">Étudiant</option>
            <option value="chercheur">Chercheur</option>
            <option value="recruteur">Recruteur</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Chargement des utilisateurs...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="no-results"><Users size={48} />
            <h3>Aucun utilisateur trouvé</h3>
            <p>Essayez de modifier vos filtres de recherche</p>
          </div>
        ) : (
          <div className="users-table">
            <table>
              <thead>
                <tr><th>Utilisateur</th>
                  <th>Rôle</th>
                  <th>Téléphone</th>
                  <th>Localisation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-info"><div className="user-avatar" style={{ background: getRoleBadgeColor(user.type) }}>{(user.first_name || user.email || 'U').charAt(0).toUpperCase()}</div><div><div className="user-name">{user.first_name} {user.last_name}</div><div className="user-email"><Mail size={14} />{user.email}</div></div></div>
                    </td>
                    <td><span className="role-badge" style={{ background: `${getRoleBadgeColor(user.type)}20`, color: getRoleBadgeColor(user.type) }}>{getRoleLabel(user.type)}</span></td>
                    <td><div className="info-text">{user.telephone || '-'}</div></td>
                    <td><div className="info-text">{user.localisation || '-'}</div></td>
                    <td><div className="action-btns">
                      <button className="btn-view" onClick={() => setViewUser(user)} title="Voir détails"><Eye size={16} /></button>
                      <button className="btn-edit" onClick={() => handleEdit(user)}><Edit size={16} />Modifier</button>
                      <button className="btn-delete" onClick={() => setUserToDelete(user)}><Trash2 size={16} /></button>
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-form" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header"><h2>{modalMode === 'create' ? 'Ajouter un Utilisateur' : "Modifier l'Utilisateur"}</h2><button className="close-btn" onClick={() => setShowModal(false)}><X size={24} /></button></div>
              <form onSubmit={handleSubmit}>
                {submitError && <div className="form-error">{submitError}</div>}
                <div className="form-grid">
                  <div className="form-group"><label>Email *</label><input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required /></div>
                  <div className="form-group"><label>Type *</label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} required><option value="etudiant">Étudiant</option><option value="chercheur">Chercheur</option><option value="recruteur">Recruteur</option><option value="admin">Admin</option></select></div>
                  <div className="form-group"><label>Prénom</label><input type="text" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} /></div>
                  <div className="form-group"><label>Nom</label><input type="text" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} /></div>
                  <div className="form-group"><label>Téléphone</label><input type="tel" value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} placeholder="+212 6XX XXX XXX" /></div>
                  <div className="form-group"><label>Localisation</label><input type="text" value={formData.localisation} onChange={(e) => setFormData({ ...formData, localisation: e.target.value })} placeholder="Ville, Pays" /></div>
                  <div className="form-group full-width"><label>{modalMode === 'create' ? 'Mot de passe *' : 'Nouveau mot de passe (laisser vide pour ne pas changer)'}</label><input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={modalMode === 'create'} placeholder={modalMode === 'edit' ? '••••••••' : ''} /></div>
                </div>
                <div className="form-actions"><button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Annuler</button><button type="submit" className="btn-save"><Save size={18} />{modalMode === 'create' ? 'Ajouter' : 'Enregistrer'}</button></div>
              </form>
            </div>
          </div>
        )}

        {userToDelete && (
          <div className="modal-overlay" onClick={() => setUserToDelete(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-icon"><AlertCircle size={48} /></div>
              <h2>Confirmer la suppression</h2>
              <p>Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{userToDelete.first_name} {userToDelete.last_name}</strong> ?</p>
              <p className="warning-text">Cette action est irréversible et supprimera toutes les données associées.</p>
              <div className="modal-actions"><button className="btn-cancel" onClick={() => setUserToDelete(null)}>Annuler</button><button className="btn-confirm-delete" onClick={() => handleDeleteUser(userToDelete.id)}><Trash2 size={18} />Supprimer définitivement</button></div>
            </div>
          </div>
        )}

        {/* View User Details Modal */}
        {viewUser && (
          <div className="modal-overlay" onClick={() => setViewUser(null)}>
            <div className="modal-view" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Détails de l'Utilisateur</h2>
                <button className="close-btn" onClick={() => setViewUser(null)}><X size={24} /></button>
              </div>
              <div className="user-details">
                <div className="user-detail-header">
                  <div className="user-avatar-large" style={{ background: getRoleBadgeColor(viewUser.type) }}>
                    {(viewUser.first_name || viewUser.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="user-detail-info">
                    <h3>{viewUser.first_name} {viewUser.last_name}</h3>
                    <span className="role-badge" style={{ background: `${getRoleBadgeColor(viewUser.type)}20`, color: getRoleBadgeColor(viewUser.type) }}>
                      {getRoleLabel(viewUser.type)}
                    </span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Informations de Contact</h4>
                  <div className="detail-row">
                    <Mail size={18} />
                    <span>{viewUser.email}</span>
                  </div>
                  <div className="detail-row">
                    <Phone size={18} />
                    <span>{viewUser.telephone || 'Non renseigné'}</span>
                  </div>
                  <div className="detail-row">
                    <MapPin size={18} />
                    <span>{viewUser.localisation || 'Non renseignée'}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Informations du Compte</h4>
                  <div className="detail-row">
                    <Users size={18} />
                    <span>ID: {viewUser.id}</span>
                  </div>
                  <div className="detail-row">
                    <Activity size={18} />
                    <span>Type: {getRoleLabel(viewUser.type)}</span>
                  </div>
                </div>

                {viewUser.bio && (
                  <div className="detail-section">
                    <h4>Biographie</h4>
                    <p className="bio-text">{viewUser.bio}</p>
                  </div>
                )}

                <div className="detail-actions">
                  <button className="btn-edit" onClick={() => { setViewUser(null); handleEdit(viewUser); }}>
                    <Edit size={18} /> Modifier
                  </button>
                  <button className="btn-delete" onClick={() => { setViewUser(null); setUserToDelete(viewUser); }}>
                    <Trash2 size={18} /> Supprimer
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer><div className="footer-logo"><svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg><span>AcademiaConnect</span></div><p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p></footer>
      </main>
    </div>
  );
};

export default AdminUsersPage;
