import React, { useEffect, useState } from 'react';
import api from '../api/axios';

import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('favorites/');
        const list = data.results || data;
        setFavorites(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error('Erreur favorites', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1>Favoris</h1>
            <p>Universités enregistrées dans vos favoris.</p>
          </div>
          <div>{user ? <span>Connecté : {user.email}</span> : <Link to="/login">Se connecter</Link>}</div>
        </header>

        {loading ? <p>Chargement...</p> : (
          <div>
            {favorites.length === 0 ? (
              <p>Aucun favori. Allez sur la page universités pour ajouter.</p>
            ) : (
              <ul>
                {favorites.map((f) => (
                  <li key={f.id} style={{ marginBottom: '0.8rem', padding: '0.7rem', border: '1px solid #e2e8f0', borderRadius: '0.4rem' }}>
                    <div style={{ fontWeight: 700 }}>{f.university_name ?? f.university}</div>
                    <div style={{ color: '#475569' }}>Ajouté le: {new Date(f.date_added).toLocaleDateString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
  );
};

export default Favorites;
