import React, { useState } from 'react';
import {
  Briefcase,
  PlusCircle, Send,
  MapPin, DollarSign, Code, AlignLeft, ClipboardList, Lightbulb
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const PostOfferPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    titre: '',
    offer_type: 'PhD',
    localisation: '',
    salaire: '',
    description: '',
    competences: '',
    statut: 'Ouvert'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Validate required fields
    if (!formData.titre || !formData.titre.trim()) {
      setError('Le titre de l\'offre est requis.');
      setLoading(false);
      return;
    }
    if (!formData.localisation || !formData.localisation.trim()) {
      setError('La localisation est requise.');
      setLoading(false);
      return;
    }
    if (!formData.description || formData.description.trim() === '') {
      setError('La description est requise.');
      setLoading(false);
      return;
    }
    
    try {
      const payload = {
        titre: formData.titre.trim(),
        offer_type: formData.offer_type,
        localisation: formData.localisation.trim(),
        salaire: String(formData.salaire || ''),
        description: formData.description.trim(),
        competences: formData.competences,
        statut: formData.statut
      };
      console.log('Sending payload:', payload);
      await api.post('offres/', payload);
      alert('Offre publiée avec succès !');
      navigate('/recruteur/my-offers');
    } catch (err) {
      console.error('Error creating offer:', err);
      console.error('Response data:', err.response?.data);
      const msg = err.response?.data?.detail || err.response?.data || err.message;
      setError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="welcome-card" style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: '1rem',
        padding: '2rem',
        marginBottom: '2rem'
      }}>
        <h2>Publier une offre de recherche</h2>
        <p>Remplissez les détails ci-dessous pour trouver votre prochain collaborateur scientifique.</p>
      </div>

      <div className="form-container" style={{
        background: 'rgba(30, 41, 59, 0.5)',
        border: '1px solid rgba(51, 65, 85, 0.5)',
        borderRadius: '1rem',
        padding: '2.5rem'
      }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
            {error && <div style={{ color: '#ef4444', marginBottom: '1rem', gridColumn: 'span 2' }}>{error}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Briefcase size={18} /> Titre de l'offre
              </label>
              <input
                type="text"
                placeholder="ex: Chercheur en Intelligence Artificielle"
                required
                value={formData.titre}
                onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={18} /> Type d'offre
              </label>
              <select
                value={formData.offer_type}
                onChange={(e) => setFormData({ ...formData, offer_type: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              >
                <option value="Internship">Stage / PFE</option>
                <option value="PostDoc">PostDoc</option>
                <option value="PhD">PhD (Doctorant)</option>
                <option value="CDI">CDI (Chercheur)</option>
                <option value="CDD">CDD (Projet)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={18} /> Localisation
              </label>
              <input
                type="text"
                placeholder="ex: Casablanca, Maroc"
                required
                value={formData.localisation}
                onChange={(e) => setFormData({ ...formData, localisation: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <DollarSign size={18} /> Salaire mensuel (DH)
              </label>
              <input
                type="number"
                placeholder="ex: 12000"
                value={formData.salaire}
                onChange={(e) => setFormData({ ...formData, salaire: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={18} /> Compétences requises
              </label>
              <textarea
                placeholder="Séparez les compétences par des virgules (ex: Python, PyTorch, Rédaction scientifique...)"
                rows="3"
                value={formData.competences}
                onChange={(e) => setFormData({ ...formData, competences: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              ></textarea>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
              <label style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlignLeft size={18} /> Description du projet
              </label>
              <textarea
                placeholder="Décrivez les objectifs de recherche et le profil recherché..."
                rows="6"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ background: '#0f172a', border: '1px solid rgba(51, 65, 85, 0.8)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'white', fontSize: '1rem' }}
              />
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.75rem 2rem',
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                border: 'none',
                borderRadius: '0.75rem',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <Send size={18} />
              <span>{loading ? 'Publication...' : "Publier l'annonce"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostOfferPage;
