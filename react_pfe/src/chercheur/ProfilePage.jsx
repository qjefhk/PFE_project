import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Microscope, FileText, Mail, MapPin, Phone, Edit2, Camera, Linkedin, Globe, Award, Save, XCircle } from 'lucide-react';

const ProfilePage = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    // Utilisateur connecté depuis le localStorage (nom, prénom, email)
    // Utilisateur connecté depuis le localStorage (nom, prénom, email)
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
                    email: u.email,
                    tel: u.telephone || '',
                    ville: u.user_city || '',
                    localisation: u.localisation || '',
                    institution: '',
                    laboratoire: '',
                    titre: 'Chercheur',
                    bio: u.bio || '',
                    domaines: [],
                    publications: [],
                    social: {
                        googleScholar: '',
                        linkedin: '',
                        researchGate: ''
                    }
                };
            }
        } catch {
            // fallback vers des valeurs neutres
        }
        return {
            id: null,
            nom: "Chercheur",
            prenom: "",
            email: "",
            tel: "",
            ville: "",
            localisation: "",
            institution: "",
            laboratoire: "",
            titre: "Chercheur",
            bio: "",
            domaines: [],
            publications: [],
            social: {
                googleScholar: "",
                linkedin: "",
                researchGate: ""
            }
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
                        email: apiUser.email,
                        tel: apiUser.telephone || '',
                        ville: apiUser.user_city || '',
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
                user_city: user.ville,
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
                ville: dataToUpdate.user_city || '',
                localisation: dataToUpdate.localisation || '',
                bio: dataToUpdate.bio || ''
            };

            // Persist updated user info to localStorage
            try {
                const stored = JSON.parse(localStorage.getItem('user') || '{}');
                localStorage.setItem('user', JSON.stringify({
                    ...stored, ...{
                        first_name: dataToUpdate.first_name,
                        last_name: dataToUpdate.last_name,
                        telephone: dataToUpdate.telephone || '',
                        user_city: dataToUpdate.user_city || '',
                        localisation: dataToUpdate.localisation || '',
                        bio: dataToUpdate.bio || ''
                    }
                }));
            } catch (e) {
                console.error("Error updating user in localStorage", e);
            }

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
                                <div className="avatar researcher">
                                    {(user.prenom || 'C').charAt(0)}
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
                                <p className="user-title">{user.titre}</p>
                                <p className="user-institution">{user.institution}</p>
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
                                            value={user.ville}
                                            onChange={(e) => setUser({ ...user, ville: e.target.value })}
                                            placeholder="Ville"
                                        />
                                    ) : (
                                        <span>{user.ville || 'Non renseignée'}</span>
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
                            <h3>Réseaux de Recherche</h3>
                            <div className="social-links">
                                <a href="#" className="social-link">
                                    <Award size={18} />
                                    <span>Google Scholar</span>
                                </a>
                                <a href="#" className="social-link">
                                    <Linkedin size={18} />
                                    <span>LinkedIn Profile</span>
                                </a>
                                <a href="#" className="social-link">
                                    <Globe size={18} />
                                    <span>ResearchGate</span>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="profile-main">
                        <div className="detail-section">
                            <h3>Description / Bio</h3>
                            {isEditing ? (
                                <textarea
                                    className="edit-textarea"
                                    value={user.bio}
                                    onChange={(e) => setUser({ ...user, bio: e.target.value })}
                                    placeholder="Biographie académique..."
                                    rows={4}
                                />
                            ) : (
                                <p className="bio-text">{user.bio || "Aucune bio renseignée."}</p>
                            )}
                        </div>

                        <div className="detail-section">
                            <h3>Laboratoire & Affiliation</h3>
                            <div className="lab-item">
                                <div className="lab-icon">
                                    <Microscope size={20} />
                                </div>
                                <div className="lab-content">
                                    <h4>{user.laboratoire}</h4>
                                    <p>{user.institution}</p>
                                    <span className="lab-role">Chercheur Associé</span>
                                </div>
                            </div>
                        </div>

                        <div className="detail-section">
                            <h3>Domaines d'expertise</h3>
                            <div className="skills-grid">
                                {user.domaines.map((domaine, index) => (
                                    <span key={index} className="skill-tag researcher">{domaine}</span>
                                ))}
                            </div>
                        </div>

                        <div className="detail-section">
                            <h3>Publications Récentes</h3>
                            <div className="publications-list">
                                {user.publications.map((pub) => (
                                    <div key={pub.id} className="publication-item">
                                        <div className="pub-info">
                                            <h4>{pub.titre}</h4>
                                            <p>{pub.journal} • {pub.date}</p>
                                        </div>
                                        <button className="btn-view-pub">
                                            <FileText size={16} />
                                        </button>
                                    </div>
                                ))}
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
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>© 2026 AcademiaConnect. Accélérer la découverte scientifique.</p>
            </footer>

            <style>{`
                .dashboard-container { min-height: 100vh; background: #020617; color: white; width: 100%; }
                
                /* Navbar */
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

                .logo { display: flex; align-items: center; gap: 0.5rem; font-weight: bold; color: #3b82f6; font-size: 0.9rem; }

                .nav-links { display: flex; align-items: center; gap: 0.5rem; flex: 1; }
                .nav-link { display: flex; align-items: center; margin-right: 15px; gap: 0.5rem; padding: 0.65rem 1rem; color: #94a3b8; text-decoration: none; border-radius: 0.75rem; transition: all 0.2s; font-size: 0.9rem; }
                .nav-link:hover { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }

                .nav-actions { display: flex; align-items: center; gap: 0.5rem; }
                .nav-action { display: flex; align-items: center; gap: 0.5rem; padding: 0.65rem 1rem; color: #94a3b8; text-decoration: none; border-radius: 0.75rem; transition: all 0.2s; font-size: 0.95rem; }
                .nav-action.active { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
                .nav-action.special { color: #60a5fa; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); }

                .logout-btn { padding: 0.65rem; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 0.75rem; color: #ef4444; cursor: pointer; display: flex; align-items: center; justify-content: center; }

                /* Profile Content */
                .content { padding: 2rem; max-width: 1200px; margin: 0 auto; width: 100%; }

                .profile-grid {
                    display: grid;
                    grid-template-columns: 350px 1fr;
                    gap: 2rem;
                }

                .user-card, .social-card, .detail-section {
                    background: rgba(15, 23, 42, 0.6);
                    border: 1px solid rgba(51, 65, 85, 0.4);
                    border-radius: 1.25rem;
                    padding: 2rem;
                    margin-bottom: 1.5rem;
                }

                .avatar-section { position: relative; width: 100px; height: 100px; margin: 0 auto 1.5rem; }
                .avatar.researcher { width: 100%; height: 100%; background: linear-gradient(135deg, #3b82f6, #06b6d4); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: bold; color: white; }
                .edit-avatar { position: absolute; bottom: 0; right: 0; background: #3b82f6; color: white; border: none; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 2px solid #020617; }

                .user-basics { text-align: center; margin-bottom: 2rem; }
                .user-basics h2 { font-size: 1.5rem; margin-bottom: 0.25rem; }
                .user-title { color: #3b82f6; font-weight: 600; font-size: 0.95rem; }
                .user-institution { color: #94a3b8; font-size: 0.9rem; }

                .user-contact { display: flex; flex-direction: column; gap: 1rem; }
                .contact-item { display: flex; align-items: center; gap: 1rem; color: #e2e8f0; font-size: 0.9rem; }
                .contact-item svg { color: #3b82f6; }

                .social-card h3 { font-size: 1.1rem; margin-bottom: 1.5rem; color: #f8fafc; }
                .social-links { display: flex; flex-direction: column; gap: 1rem; }
                .social-link { display: flex; align-items: center; gap: 1rem; color: #94a3b8; text-decoration: none; transition: 0.2s; }
                .social-link:hover { color: #3b82f6; }

                /* Main Column */
                .detail-section h3 { font-size: 1.25rem; margin-bottom: 1.5rem; color: #f8fafc; border-bottom: 1px solid rgba(51, 65, 85, 0.3); padding-bottom: 0.75rem; }
                .bio-text { color: #94a3b8; line-height: 1.7; }

                .lab-item { display: flex; gap: 1.5rem; }
                .lab-icon { width: 48px; height: 48px; background: rgba(59, 130, 246, 0.1); border-radius: 0.75rem; display: flex; align-items: center; justify-content: center; color: #3b82f6; flex-shrink: 0; }
                .lab-content h4 { font-size: 1.1rem; margin-bottom: 0.25rem; }
                .lab-content p { color: #94a3b8; font-size: 0.95rem; }
                .lab-role { font-size: 0.85rem; color: #64748b; margin-top: 0.5rem; display: block; }

                .skills-grid { display: flex; flex-wrap: wrap; gap: 0.75rem; }
                .skill-tag.researcher { padding: 0.5rem 1rem; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 0.75rem; color: #3b82f6; font-size: 0.85rem; font-weight: 500; }

                .publications-list { display: flex; flex-direction: column; gap: 1rem; }
                .publication-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: rgba(51, 65, 85, 0.2); border-radius: 0.75rem; border: 1px solid rgba(51, 65, 85, 0.3); }
                .pub-info h4 { font-size: 0.95rem; color: #e2e8f0; margin-bottom: 0.25rem; }
                .pub-info p { font-size: 0.85rem; color: #94a3b8; }
                .btn-view-pub { background: none; border: none; color: #94a3b8; cursor: pointer; transition: 0.2s; }
                .btn-view-pub:hover { color: #3b82f6; }

                footer { padding: 2rem; border-top: 1px solid rgba(51, 65, 85, 0.5); display: flex; flex-direction: column; align-items: center; gap: 1rem; margin-top: 4rem; }
                .footer-logo { display: flex; align-items: center; gap: 0.5rem; font-weight: bold; color: #3b82f6; font-size: 0.9rem; }

                @media (max-width: 1024px) {
                    .profile-grid { grid-template-columns: 1fr; }
                    .nav-links, .nav-actions { display: none; }
                }

                .btn-edit-profile {
                    width: 100%;
                    padding: 0.75rem;
                    background: rgba(59, 130, 246, 0.1);
                    border: 1px solid rgba(59, 130, 246, 0.3);
                    border-radius: 0.75rem;
                    color: #3b82f6;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    transition: 0.2s;
                    margin-top: 1.5rem;
                }
                .btn-edit-profile:hover { background: rgba(59, 130, 246, 0.2); }

                /* Edit Mode Styles */
                .edit-input, .edit-input-sm {
                    background: rgba(15, 23, 42, 0.6);
                    border: 1px solid rgba(59, 130, 246, 0.5);
                    color: white;
                    padding: 0.5rem;
                    border-radius: 0.5rem;
                    width: 100%;
                    margin-bottom: 0.5rem;
                }
                .edit-form-basics { display: flex; gap: 0.5rem; justify-content: center; }
                
                .edit-actions { display: flex; gap: 0.5rem; width: 100%; margin-top: 1rem;}
                .btn-save { flex: 1; background: #3b82f6; color: white; border: none; padding: 0.75rem; border-radius: 0.75rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
                .btn-save:hover { background: #2563eb; }
                .btn-cancel { flex: 1; background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.5); padding: 0.75rem; border-radius: 0.75rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
                .btn-cancel:hover { background: rgba(239, 68, 68, 0.3); }

                .edit-textarea {
                    width: 100%;
                    background: rgba(15, 23, 42, 0.6);
                    border: 1px solid rgba(51, 65, 85, 0.5);
                    color: white;
                    padding: 0.75rem;
                    border-radius: 0.75rem;
                    resize: vertical;
                    font-family: inherit;
                }
                .edit-textarea:focus { border-color: #3b82f6; outline: none; }
            `}</style>
        </div>
    );
};

export default ProfilePage;
