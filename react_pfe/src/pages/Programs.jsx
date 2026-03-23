import React, { useEffect, useState } from 'react';
import api from '../api/axios';

import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const { data } = await api.get('programs/');
        const list = data.results || data;
        setPrograms(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error('Erreur chargement programmes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPrograms();
  }, []);

  return (

      <div className="page-container">
        <header className="page-header">
        <div>
          <h1>Programmes Académiques</h1>
          <p>Explorez les programmes disponibles par université.</p>
        </div>
        <div>
          {user ? <span>Connecté : {user.email}</span> : <Link to="/login">Se connecter</Link>}
        </div>
      </header>

      {loading ? (
        <p>Chargement des programmes...</p>
      ) : programs.length === 0 ? (
        <p>Aucun programme trouvé.</p>
      ) : (
        <div className="grid-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
          {programs.map((program) => (
            <div key={program.id} className="card" style={{ padding: '1rem', border: '1px solid #d1d5db', borderRadius: '0.5rem' }}>
              <div style={{ marginBottom: '0.7rem' }}>
                <strong style={{ fontSize: '1.05rem' }}>{program.name}</strong>
                <span style={{ float: 'right', color: '#475569', fontSize: '0.84rem' }}>{program.degree}</span>
              </div>
              <p style={{ margin: '0.35rem 0' }}>{program.description || 'Aucune description.'}</p>
              <p style={{ margin: '0.35rem 0', color: '#0f172a', fontWeight: 600 }}>Université: {program.university_name || program.university}</p>
            </div>
          ))}
        </div>
      )}
      </div>
  );
};

export default Programs;
