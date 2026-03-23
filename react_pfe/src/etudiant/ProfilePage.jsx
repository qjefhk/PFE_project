import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { GraduationCap, FileText, Briefcase, User, Mail, MapPin, Phone, Edit2, Camera, Github, Linkedin, Globe, Sparkles, LogOut, Menu, X, Save, XCircle, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';


const ProfilePage = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    // On essaie de récupérer l'utilisateur connecté depuis le localStorage
    // On essaie de récupérer l'utilisateur connecté depuis le localStorage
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
                    localisation: u.localisation || '',
                    universite: '',
                    filiere: u.type,
                    niveau: '',
                    bio: u.bio || '',
                    competences: [],
                    social: {
                        github: '',
                        linkedin: '',
                        website: ''
                    }
                };
            }
        } catch {
            // ignore
        }
        return {
            id: null,
            nom: "Utilisateur",
            prenom: "",
            email: "",
            tel: "",
            localisation: "",
            universite: "",
            filiere: "",
            niveau: "",
            bio: "",
            competences: [],
            social: {
                github: "",
                linkedin: "",
                website: ""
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

            // Update localStorage with new data
            const stored = JSON.parse(localStorage.getItem('user') || '{}');
            localStorage.setItem('user', JSON.stringify({
                ...stored,
                first_name: dataToUpdate.first_name,
                last_name: dataToUpdate.last_name,
                telephone: dataToUpdate.telephone,
                localisation: dataToUpdate.localisation,
                bio: dataToUpdate.bio
            }));

            setIsEditing(false);
            alert('Profil mis à jour avec succès !');
        } catch (error) {
            console.error('Error updating profile:', error);
            const errorMsg = error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message ||
                'Erreur inconnue';
            alert(`Erreur lors de la mise à jour du profil : ${errorMsg}`);
        } finally {
            setLoading(false);
        }
    };

    return (<>
        <main className="content">
            <div className="profile-grid">
                {/* Left Column - User Info Card */}
                <div className="profile-sidebar">
                    <div className="user-card">
                        <div className="avatar-section">
                            <div className="avatar">
                                {user.nom.charAt(0)}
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
                            <p className="user-title">{user.filiere}</p>
                            <p className="user-institution">{user.universite}</p>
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
                        <h3>Réseaux</h3>
                        <div className="social-links">
                            <a href={`https://github.com/${user.social.github}`} className="social-link">
                                <Github size={18} />
                                <span>{user.social.github}</span>
                            </a>
                            <a href={`https://linkedin.com/in/${user.social.linkedin}`} className="social-link">
                                <Linkedin size={18} />
                                <span>{user.social.linkedin}</span>
                            </a>
                            <a href={`https://${user.social.website}`} className="social-link">
                                <Globe size={18} />
                                <span>Portfolio</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Right Column - Details */}
                <div className="profile-main">
                    <div className="detail-section">
                        <h3>À propos</h3>
                        {isEditing ? (
                            <textarea
                                className="edit-textarea"
                                value={user.bio}
                                onChange={(e) => setUser({ ...user, bio: e.target.value })}
                                placeholder="Parlez-nous de vous..."
                                rows={4}
                            />
                        ) : (
                            <p className="bio-text">{user.bio || "Aucune bio renseignée."}</p>
                        )}
                    </div>

                    <div className="detail-section">
                        <h3>Formation</h3>
                        <div className="education-item">
                            <div className="edu-icon">
                                <GraduationCap size={20} />
                            </div>
                            <div className="edu-content">
                                <h4>{user.niveau} en {user.filiere}</h4>
                                <p>{user.universite}</p>
                                <span className="edu-date">2024 - Présent</span>
                            </div>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Compétences</h3>
                        <div className="skills-grid">
                            {user.competences.map((skill, index) => (
                                <span key={index} className="skill-tag">{skill}</span>
                            ))}
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Candidatures Récentes</h3>
                        <div className="empty-state">
                            <Briefcase size={32} />
                            <p>Aucune candidature récente à afficher.</p>
                            <Link to="/etudiant/universities" className="btn-browse">Explorer les Universités</Link>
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
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>&copy; 2026 AcademiaConnect. Éclairer les chemins vers le succès.</p>
        </footer>
    </>
    );
};

export default ProfilePage;
