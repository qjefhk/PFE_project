import React, { useState } from 'react';
import { Eye, Edit, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TemplatesPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [templates] = useState([
    { id: 1, name: 'CV Moderne Professionnel', thumbnail: '📄', color: '#3b82f6', category: 'Moderne' },
    { id: 2, name: 'CV Créatif Designer', thumbnail: '🎨', color: '#8b5cf6', category: 'Créatif' },
    { id: 3, name: 'Modèle Lettre - Formelle', thumbnail: '✉️', color: '#10b981', category: 'Lettre' },
    { id: 4, name: 'CV Minimaliste', thumbnail: '📋', color: '#06b6d4', category: 'Minimaliste' }
  ]);

  const filtered = templates.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: 20 }}>
      <h1>Templates</h1>
      <p>Choisissez un modèle pour créer votre CV ou lettre de motivation.</p>

      <div style={{ margin: '16px 0', display: 'flex', gap: 8 }}>
        <Search size={16} />
        <input placeholder="Rechercher un modèle..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {filtered.map(t => (
          <div key={t.id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 36 }}>{t.thumbnail}</div>
            <h3>{t.name}</h3>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={() => navigate('/templates/editor/' + t.id, { state: { template: t, type: 'cv' } })}>
                <Edit size={14} /> Utiliser
              </button>
              <button onClick={() => navigate('/templates/editor/' + t.id, { state: { template: t, type: 'letter' } })}>
                <Eye size={14} /> Personnaliser lettre
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplatesPage;
