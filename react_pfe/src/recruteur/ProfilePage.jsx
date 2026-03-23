import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Mail, MapPin, Phone, Camera, Globe, Building2, TrendingUp, Save, XCircle, Edit2, PlusCircle, ClipboardList, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './ProfilePage.css';

const ProfilePage = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Utilisateur connecté depuis le localStorage
    // Utilisateur connecté depuis le localStorage
    const [user, setUser] = useState(() => {
        try {
            const stored = localStorage.getItem('user');
            if (stored) {
                const u = JSON.parse(stored);
                // Basic structure, will be enriched by API fetch
                return {
                    id: u.id || null,
                    nom: u.last_name || '',
                    prenom: u.first_name || '',
                    email: u.email || '',
                    tel: u.telephone || '',
                    localisation: u.localisation || '',
                    entreprise: '',
                    poste: 'Recruteur',
                    bio: u.bio || '',
                    secteur: '',
                    stats: {
                        offresActives: 0,
                        candidatsRecus: 0,
                        recrutements: 0
                    },
                    site: ''
                };
            }
        } catch (e) {
            console.error("Error parsing user from localStorage", e);
        }
        return {
            id: null,
            nom: "",
            prenom: "",
            email: "",
            tel: "",
            localisation: "",
            entreprise: "",
            poste: "Recruteur",
            bio: "",
            secteur: "",
            stats: {
                offresActives: 0,
                candidatsRecus: 0,
                recrutements: 0
            },
            site: ""
        };
    });

    useEffect(() => {
        const fetchUserData = async () => {
            if (user.id) {
                try {
                    const response = await api.get(`utilisateurs/${user.id}/`);
                    const apiUser = response.data;
                    setUser(prev => ({
                        ...prev,
                        nom: apiUser.last_name || '',
                        prenom: apiUser.first_name || '',
                        email: apiUser.email || '',
                        tel: apiUser.telephone || '',
                        localisation: apiUser.localisation || '',
                        bio: apiUser.bio || '',
                    }));
                } catch (error) {
                    console.error("Error fetching user data", error);
                }
            }
        };
        fetchUserData();
    }, [user.id]);

    const handleSave = async () => {
        if (!user.id) {
            alert('Impossible de mettre à jour : identifiant utilisateur manquant. Veuillez vous reconnecter.');
            return;
        }
        setLoading(true);
        try {
            const dataToUpdate = {
                first_name: user.prenom,
                last_name: user.nom,
                telephone: user.tel,
                localisation: user.localisation,
                bio: user.bio
            };
            await api.patch(`utilisateurs/${user.id}/`, dataToUpdate);

            // Update local user object structure to reflect changes immediately
            const updatedUser = {
                ...user,
                nom: dataToUpdate.last_name,
                prenom: dataToUpdate.first_name,
                tel: dataToUpdate.telephone || '',
                localisation: dataToUpdate.localisation || '',
                bio: dataToUpdate.bio || ''
            };
            // Persist updated user info to localStorage (backend returns first_name/last_name)
            try {
                const stored = JSON.parse(localStorage.getItem('user') || '{}');
                localStorage.setItem('user', JSON.stringify({ ...stored, ...{
                    first_name: dataToUpdate.first_name,
                    last_name: dataToUpdate.last_name,
                    telephone: dataToUpdate.telephone || '',
                    localisation: dataToUpdate.localisation || '',
                    bio: dataToUpdate.bio || ''
                }}));
            } catch (e) {
                console.error("Error updating user in localStorage", e);}

            setUser(updatedUser);
            setIsEditing(false);
        } catch (error) {
            console.error("Error updating profile", error);
            const serverMessage = error.response?.data?.detail ||
                error.response?.data?.message ||
                (typeof error.response?.data === 'string' ? error.response.data : null) ||
                JSON.stringify(error.response?.data) ||
                error.message;
            alert(`Erreur lors de la mise à jour du profil : ${serverMessage}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <main className="content">
                <div className="profile-grid">
                    {/* Left Column */}
                    <div className="profile-sidebar">
                        <div className="user-card">
                            <div className="avatar-section">
                                <div className="avatar recruiter">
                                    {(user.prenom || 'R').charAt(0)}
                                </div>
                                <button className="edit-avatar">
                                    <Camera size={16} />
                                </button>
                            </div>
                            <div className="user-basics">
                                {isEditing ? (
                                    <div className="edit-form-basics">
                                        <input
                                            className="edit-input"
                                            value={user.prenom}
                                            onChange={(e) => setUser({ ...user, prenom: e.target.value })}
                                            placeholder="Prénom"
                                        />
                                        <input
                                            className="edit-input"
                                            value={user.nom}
                                            onChange={(e) => setUser({ ...user, nom: e.target.value })}
                                            placeholder="Nom"
                                        />
                                    </div>
                                ) : (
                                    <h2>{user.prenom} {user.nom}</h2>
                                )}
                                <p className="user-title">{user.poste}</p>
                                <p className="user-institution">{user.entreprise}</p>
                            </div>
                            <div className="user-contact">
                                <div className="contact-item">
                                    <Mail size={16} />
                                    <span>{user.email}</span>
                                </div>
                                <div className="contact-item">
                                    <Phone size={16} />
                                    {isEditing ? (
                                        <input
                                            className="edit-input-sm"
                                            value={user.tel}
                                            onChange={(e) => setUser({ ...user, tel: e.target.value })}
                                            placeholder="Téléphone"
                                        />
                                    ) : (
                                        <span>{user.tel || 'Non renseigné'}</span>
                                    )}
                                </div>
                                <div className="contact-item">
                                    <MapPin size={16} />
                                    {isEditing ? (
                                        <input
                                            className="edit-input-sm"
                                            value={user.localisation}
                                            onChange={(e) => setUser({ ...user, localisation: e.target.value })}
                                            placeholder="Ville"
                                        />
                                    ) : (
                                        <span>{user.localisation || 'Non renseigné'}</span>
                                    )}
                                </div>
                            </div>
                            {isEditing ? (
                                <div className="edit-actions">
                                    <button className="btn-save" onClick={handleSave} disabled={loading}>
                                        <Save size={16} />
                                        {loading ? '...' : 'Enregistrer'}
                                    </button>
                                    <button className="btn-cancel" onClick={() => setIsEditing(false)}>
                                        <XCircle size={16} />
                                        Annuler
                                    </button>
                                </div>
                            ) : (
                                <button className="btn-edit-profile" onClick={() => setIsEditing(true)}>
                                    <Edit2 size={16} />
                                    Modifier le profil
                                </button>
                            )}
                        </div>

                        <div className="social-card">
                            <h3>Informations Entreprise</h3>
                            <div className="social-links">
                                <div className="social-link">
                                    <Building2 size={18} />
                                    <span>{user.secteur}</span>
                                </div>
                                <a href={`https://${user.site}`} className="social-link">
                                    <Globe size={18} />
                                    <span>{user.site}</span>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="profile-main">
                        <div className="detail-section">
                            <h3>Bio Professionnelle</h3>
                            {isEditing ? (
                                <textarea
                                    className="edit-textarea"
                                    value={user.bio}
                                    onChange={(e) => setUser({ ...user, bio: e.target.value })}
                                    placeholder="Présentation de l'entreprise..."
                                    rows={4}
                                />
                            ) : (
                                <p className="bio-text">{user.bio || "Aucune bio renseignée."}</p>
                            )}
                        </div>

                        <div className="detail-section">
                            <h3>Statistiques d'Activité</h3>
                            <div className="stats-mini-grid">
                                <div className="stat-mini-card">
                                    <TrendingUp size={20} />
                                    <div>
                                        <span>Offres Actives</span>
                                        <h4>{user.stats.offresActives}</h4>
                                    </div>
                                </div>
                                <div className="stat-mini-card">
                                    <Users size={20} />
                                    <div>
                                        <span>Candidats</span>
                                        <h4>{user.stats.candidatsRecus}</h4>
                                    </div>
                                </div>
                                <div className="stat-mini-card">
                                    <Users size={20} />
                                    <div>
                                        <span>Recrutements</span>
                                        <h4>{user.stats.recrutements}</h4>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="detail-section">
                            <h3>Actions Rapides</h3>
                            <div className="quick-actions">
                                <button className="btn-quick" onClick={() => navigate('/recruteur/post-offer')}>
                                    <PlusCircle size={18} />
                                    Publier une nouvelle offre
                                </button>
                                <button className="btn-quick" onClick={() => navigate('/recruteur/my-offers')}>
                                    <ClipboardList size={18} />
                                    Gérer mes offres en cours
                                </button>
                            </div>
                        </div>
                    </div>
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


        </div>
    );
};

export default ProfilePage;