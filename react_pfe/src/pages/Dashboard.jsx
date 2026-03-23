import React, { useEffect, useState } from 'react';

import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [universities, setUniversities] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        if (user.type === 'etudiant' || user.type === 'chercheur') {
          const u = await api.get('universites/');
          setUniversities(u.data.results || u.data);
          const p = await api.get('programs/');
          setPrograms(p.data.results || p.data);
        }
        if (user.type === 'graduate' || user.type === 'chercheur' || user.type === 'recruteur') {
          const o = await api.get('offres/');
          setOffers(o.data.results || o.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return <div className="page-container"><h1>Tableau de bord</h1><p>Veuillez vous connecter.</p></div>;
  }

  return (
      <div className="page-container">
      <header className="page-header"><h1>Tableau de bord</h1><p>Bienvenue {user.first_name || user.email} ({user.type})</p></header>
      {user.type === 'etudiant' && (
        <>
          <h2>Universités recommandées</h2>
          <ul>{universities.slice(0, 4).map((u) => <li key={u.id}>{u.nom}</li>)}</ul>
          <h2>Programmes recommandés</h2>
          <ul>{programs.slice(0,4).map((p) => <li key={p.id}>{p.name} - {p.degree}</li>)}</ul>
        </>
      )}
      {user.type === 'recruteur' && (
        <>
          <h2>Vos offres</h2>
          <ul>{offers.slice(0,6).map((o) => <li key={o.id}>{o.titre} ({o.offer_type})</li>)}</ul>
          <Link to="/recruteur/my-offers">Voir toutes les offres</Link>
        </>
      )}
      {user.type === 'chercheur' && (
        <>
          <h2>Offres & stages recommandés</h2>
          <ul>{offers.slice(0,6).map((o) => <li key={o.id}>{o.titre} - {o.offer_type}</li>)}</ul>
        </>
      )}
      {user.type !== 'etudiant' && user.type !== 'recruteur' && user.type !== 'chercheur' && (
        <p>Vous pouvez explorer les universités et offres depuis le menu.</p>
      )}
      </div>
  );
};

export default Dashboard;
