import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb, PlusCircle, User, Calendar, ChevronDown, ChevronUp, Loader2, AlertCircle,
  GraduationCap, Microscope, Briefcase, FileText, BookOpen, Send, Users,
  ClipboardList, Sparkles, LogOut, Menu, X
} from 'lucide-react';
import api from '../api/axios';
import './ConseilsPage.css';
import '../etudiant/StudentHome.css';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const typeLabel = (type) => {
  const map = { chercheur: 'Chercheur', recruteur: 'Recruteur' };
  return map[type] || type;
};

const ConseilsPage = () => {
  const navigate = useNavigate();
  const [conseils, setConseils] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ titre: '', contenu: '' });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const user = (() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  })();
  const userType = user?.type || null;
  const canPublish = user && ['chercheur', 'recruteur'].includes(userType);

  useEffect(() => {
    let cancelled = false;
    const fetchConseils = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('conseils/');
        if (!cancelled) setConseils(res.data.results || res.data || []);
      } catch (err) {
        if (!cancelled) {
          const msg = err.response?.data?.detail || err.message || 'Erreur lors du chargement.';
          setError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchConseils();
    return () => { cancelled = true; };
  }, []);

  const handleSubmitConseil = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitLoading(true);
    try {
      await api.post('conseils/', { titre: formData.titre, contenu: formData.contenu });
      const res = await api.get('conseils/');
      setConseils(res.data.results || res.data || []);
      setFormData({ titre: '', contenu: '' });
      setShowForm(false);
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data || err.message;
      setSubmitError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  const homePath = userType === 'etudiant' ? '/etudiant/home' : userType === 'chercheur' ? '/chercheur/home' : userType === 'recruteur' ? '/recruteur/home' : '/';
  const LogoIcon = userType === 'chercheur' ? Microscope : userType === 'recruteur' ? Briefcase : GraduationCap;

  return (
    <div className="conseils-page dashboard-container">
    <div className="conseils-header">
        <div className="conseils-header-inner">
          <div className="conseils-title-row">
            <Lightbulb size={32} className="conseils-icon" />
            <div>
              <h1>Conseils carrière</h1>
              <p>Des chercheurs et recruteurs partagent leurs conseils pour votre parcours.</p>
            </div>
          </div>
          {canPublish && (
            <button
              type="button"
              className="btn-publish-conseil"
              onClick={() => setShowForm(!showForm)}
            >
              <PlusCircle size={20} />
              {showForm ? 'Annuler' : 'Publier un conseil'}
            </button>
          )}
        </div>
      </div>

      <div className="conseils-container">
        <AnimatePresence>
          {showForm && canPublish && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="conseils-form-section glass"
            >
              <h2>Nouveau conseil</h2>
              <form onSubmit={handleSubmitConseil}>
                <div className="form-group">
                  <label>Titre</label>
                  <input
                    type="text"
                    value={formData.titre}
                    onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                    placeholder="Ex. Préparer un entretien en recherche"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contenu</label>
                  <textarea
                    value={formData.contenu}
                    onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
                    placeholder="Partagez votre expérience et vos conseils..."
                    rows={5}
                    required
                  />
                </div>
                {submitError && (
                  <div className="form-error">
                    <AlertCircle size={16} />
                    {submitError}
                  </div>
                )}
                <button type="submit" className="btn-submit-conseil" disabled={submitLoading}>
                  {submitLoading ? <Loader2 size={20} className="spin" /> : 'Publier'}
                </button>
              </form>
            </motion.section>
          )}
        </AnimatePresence>

        <section className="conseils-list-section">
          <h2>Tous les conseils</h2>
          {loading && (
            <div className="conseils-loading">
              <Loader2 size={32} className="spin" />
              <span>Chargement...</span>
            </div>
          )}
          {!loading && error && (
            <div className="conseils-error">
              <AlertCircle size={24} />
              <p>{error}</p>
            </div>
          )}
          {!loading && !error && conseils.length === 0 && (
            <div className="conseils-empty">
              <Lightbulb size={48} />
              <p>Aucun conseil pour le moment. Les chercheurs et recruteurs peuvent en publier.</p>
            </div>
          )}
          {!loading && !error && conseils.length > 0 && (
            <ul className="conseils-list">
              {conseils.map((c) => (
                <motion.li
                  key={c.id}
                  layout
                  className="conseil-card glass"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <button
                    type="button"
                    className="conseil-card-header"
                    onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                  >
                    <div className="conseil-card-title-row">
                      <h3>{c.titre}</h3>
                      {expandedId === c.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                    <div className="conseil-card-meta">
                      <span className="author">
                        <User size={14} />
                        {[c.auteur_prenom, c.auteur_nom].filter(Boolean).join(' ') || 'Anonyme'}
                      </span>
                      <span className="type-badge">{typeLabel(c.auteur_type)}</span>
                      <span className="date">
                        <Calendar size={14} />
                        {formatDate(c.date_publication)}
                      </span>
                    </div>
                  </button>
                  <AnimatePresence>
                    {expandedId === c.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="conseil-card-body"
                      >
                        <div className="conseil-contenu">{c.contenu}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default ConseilsPage;
