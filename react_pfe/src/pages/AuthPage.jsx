import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Microscope, Briefcase, Mail, Lock, User, ArrowRight, Sparkles, Loader2, AlertCircle, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import './AuthPage.css';

/* ─── Dropdown personnalisé ─── */
const CustomSelect = ({ value, onChange, options, placeholder }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = options.find((o) => o === value);

  return (
    <div className="custom-select" ref={ref}>
      <button
        type="button"
        className={`custom-select__trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <span className={value ? 'custom-select__value' : 'custom-select__placeholder'}>
          {selected || placeholder}
        </span>
        <ChevronDown size={16} className={`custom-select__arrow ${open ? 'open' : ''}`} />
      </button>

      {open && (
        <ul className="custom-select__menu">
          {options.map((opt) => (
            <li
              key={opt}
              className={`custom-select__option ${opt === value ? 'active' : ''}`}
              onClick={() => { onChange(opt); setOpen(false); }}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('etudiant');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
    nom: '',
    prenom: '',
    telephone: '',
    user_city: '',
    bio: '',
    type_bac: '',
    filiere: '',
    niveau: 'Licence',
    specialite: '',
    competences_techniques: '',
    laboratoire: '',
    nom_entreprise: '',
    secteur: '',
    note_regionale: '',
    note_nationale: '',
    cv: null
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    localStorage.removeItem('token');
    localStorage.removeItem('refresh');

    try {
      if (isLogin) {
        // Use central auth provider so app state updates before navigation
        const response = await login(formData.email, formData.password);

        // response contains user info (MyTokenObtainPairSerializer adds it)
        const serverRole = response?.data?.user?.type || role;
        let rolePath = "/";

        if (serverRole === "etudiant") {
          rolePath = "/etudiant/home";
        } else if (serverRole === "chercheur") {
          rolePath = "/chercheur/home";
        } else if (serverRole === "recruteur") {
          rolePath = "/recruteur/home";
        }

        navigate(rolePath);
      } else {
        // Validate password confirmation
        if (formData.password !== formData.confirmPassword) {
          setError('Les mots de passe ne correspondent pas.');
          setLoading(false);
          return;
        }

        // Use FormData for file upload support
        const registrationData = new FormData();
        registrationData.append('email', formData.email);
        registrationData.append('password', formData.password);
        registrationData.append('prenom', formData.prenom);
        registrationData.append('nom', formData.nom);
        registrationData.append('telephone', formData.telephone);
        registrationData.append('user_city', formData.user_city);
        registrationData.append('bio', formData.bio);
        registrationData.append('type', role);

        // Add student-specific fields
        if (role === 'etudiant') {
          registrationData.append('type_bac', formData.type_bac);
          registrationData.append('filiere', formData.filiere);
          registrationData.append('niveau', formData.niveau);
          registrationData.append('specialite', formData.specialite);
          registrationData.append('competences_techniques', formData.competences_techniques);
          registrationData.append('note_regionale', formData.note_regionale);
          registrationData.append('note_nationale', formData.note_nationale);
        }

        // Add researcher-specific fields
        if (role === 'chercheur') {
          registrationData.append('laboratoire', formData.laboratoire);
        }

        // Add recruiter-specific fields
        if (role === 'recruteur') {
          registrationData.append('nom_entreprise', formData.nom_entreprise);
          registrationData.append('secteur', formData.secteur);
        }

        // Add CV file if present
        if (formData.cv) {
          registrationData.append('cv_pdf', formData.cv);
        }

        await api.post('register/', registrationData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        setSuccessMsg('Inscription réussie ! Connectez-vous maintenant.');
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'etudiant', label: 'Étudiant', icon: <GraduationCap size={18} /> },
    { id: 'chercheur', label: 'Chercheur', icon: <Microscope size={18} /> },
    { id: 'recruteur', label: 'Recruteur', icon: <Briefcase size={18} /> }
  ];

  return (
    <div className="auth-container">

      <div className="bg-animation">
        <div className="orb orb1"></div>
        <div className="orb orb2"></div>
      </div>

      <div className="auth-visual">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="visual-decoration"
        />
        <div className="visual-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="logo-large"
          >
            <GraduationCap size={64} />
            <h2>AcademiaConnect</h2>
          </motion.div>
          <p>Rejoignez la plus grande communauté académique et professionnelle.</p>
        </div>
      </div>

      <div className="auth-form-wrapper">
        <motion.div
          layout
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="auth-card glass"
        >
          <div className="auth-header">
            <h2>{isLogin ? 'Bon retour !' : 'Créer un compte'}</h2>
            <p>{isLogin ? 'Connectez-vous pour continuer' : 'Rejoignez-nous aujourd\'hui'}</p>
          </div>

          <div className="role-selector">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`role-btn ${role === r.id ? 'active' : ''}`}
                onClick={() => setRole(r.id)}
              >
                {r.icon}
                <span>{r.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login' : 'register'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {!isLogin && (
                  <div className="form-row">
                    <div className="input-group">
                      <label><User size={16} /> Prénom</label>
                      <input
                        type="text"
                        required
                        value={formData.prenom}
                        onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label><User size={16} /> Nom</label>
                      <input
                        type="text"
                        required
                        value={formData.nom}
                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="input-group">
                  <label><Mail size={16} /> Email professionnel</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label><Lock size={16} /> Mot de passe</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>

                {!isLogin && (
                  <div className="input-group">
                    <label><Lock size={16} /> Confirmer le mot de passe</label>
                    <input
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>
                )}

                {!isLogin && (
                  <>
                    <div className="input-group">
                      <label><User size={16} /> Téléphone</label>
                      <input
                        type="text"
                        required
                        value={formData.telephone}
                        onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                      />
                    </div>

                    <div className="input-group">
                      <label><User size={16} /> Ville</label>
                      <input
                        type="text"
                        required
                        value={formData.user_city}
                        onChange={(e) => setFormData({ ...formData, user_city: e.target.value })}
                      />
                    </div>

                    <div className="input-group">
                      <label><User size={16} /> Bio</label>
                      <input
                        type="text"
                        required
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {!isLogin && role === 'etudiant' && (
                  <>
                    <div className="input-group">
                      <label><User size={16} /> CV professionnel</label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setFormData({ ...formData, cv: e.target.files[0] || null })}
                      />
                    </div>
                    <div className="form-row">
                      <div className="input-group">
                        <label>Type de bac</label>
                        <CustomSelect
                          value={formData.type_bac}
                          onChange={(val) => setFormData({ ...formData, type_bac: val })}
                          placeholder="Sélectionnez un type de bac"
                          options={["Bac PC", "Bac SVT", "Bac SM", "Bac technique", "Bac Économie", "Bac littéraire", "Bac Pro"]}
                        />
                      </div>
                      <div className="input-group">
                        <label>Filière</label>
                        <CustomSelect
                          value={formData.filiere}
                          onChange={(val) => setFormData({ ...formData, filiere: val })}
                          placeholder="Sélectionnez une filière"
                          options={[
                            "Génie Informatique",
                            "Réseaux et Télécoms",
                            "Génie Civil",
                            "Intelligence Artificielle",
                            "Commerce",
                            "Gestion"
                          ]}
                        />
                      </div>
                      <div className="input-group">
                        <label>Niveau actuel</label>
                        <CustomSelect
                          value={formData.niveau}
                          onChange={(val) => setFormData({ ...formData, niveau: val })}
                          placeholder="Sélectionnez un niveau"
                          options={["Licence", "Master", "Doctorat"]}
                        />
                      </div>
                    </div>
                    <div className="input-group">
                      <label>Spécialité</label>
                      <CustomSelect
                        value={formData.specialite}
                        onChange={(val) => setFormData({ ...formData, specialite: val })}
                        placeholder="Sélectionnez une spécialité"
                        options={["Informatique", "Mathématiques", "Physique", "Chimie", "Biologie", "Génie Civil", "Génie électrique", "Génie mécanique"]}
                      />
                    </div>
                    <div className="input-group">
                      <label>Compétences techniques</label>
                      <input
                        type="text"
                        required
                        value={formData.competences_techniques}
                        onChange={(e) => setFormData({ ...formData, competences_techniques: e.target.value })}
                      />
                    </div>
                    <div className="form-row">
                      <div className="input-group">
                        <label>Note régionale</label>
                        <input
                          type="number"
                          required
                          value={formData.note_regionale}
                          onChange={(e) => setFormData({ ...formData, note_regionale: e.target.value })}
                        />
                      </div>
                      <div className="input-group">
                        <label>Note nationale</label>
                        <input
                          type="number"
                          required
                          value={formData.note_nationale}
                          onChange={(e) => setFormData({ ...formData, note_nationale: e.target.value })}
                        />
                      </div>
                    </div>
                  </>
                )}

                {!isLogin && role === 'chercheur' && (
                  <>
                    <div className="input-group">
                      <label><User size={16} /> CV professionnel</label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setFormData({ ...formData, cv: e.target.files[0] || null })}
                      />
                    </div>
                    <div className="input-group">
                      <label><User size={16} /> Laboratoire</label>
                      <input
                        type="text"
                        required
                        value={formData.laboratoire}
                        onChange={(e) => setFormData({ ...formData, laboratoire: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {!isLogin && role === 'recruteur' && (
                  <>
                    <div className="input-group">
                      <label><User size={16} /> Nom de l'entreprise</label>
                      <input
                        type="text"
                        required
                        value={formData.nom_entreprise}
                        onChange={(e) => setFormData({ ...formData, nom_entreprise: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label><User size={16} /> Secteur d'activité</label>
                      <input
                        type="text"
                        required
                        value={formData.secteur}
                        onChange={(e) => setFormData({ ...formData, secteur: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="error-msg">
                <AlertCircle size={14} /> {error}
              </motion.div>
            )}

            {successMsg && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="success-msg">
                <Sparkles size={14} /> {successMsg}
              </motion.div>
            )}

            <button type="submit" disabled={loading} className="btn-premium primary full-width">
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <> {isLogin ? 'Se connecter' : 'S\'inscrire'} <ArrowRight size={20} /> </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <button type="button" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà inscrit ? Se connecter"}
            </button>
          </div>
        </motion.div>
      </div>
    </div >
  );
};

export default AuthPage;