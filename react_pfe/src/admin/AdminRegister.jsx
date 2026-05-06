import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import './admin.css';

export default function AdminRegister() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [secret, setSecret] = useState('');
  const [scope] = useState('application');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    logout();
    try {
      const { data } = await api.post('admin-register/',
        { email, password, prenom, nom, secret, scope },
        { withCredentials: true }
      );
      if (data.detail === 'ok') {
        await login(email, password);
        navigate('/admin/home');
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data;
      setError(typeof msg === 'object' ? JSON.stringify(msg) : msg || 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="admin-auth-container wide">
        <h2>Inscription Administrateur (privée)</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Prénom</label>
            <input value={prenom} onChange={e => setPrenom(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Nom</label>
            <input value={nom} onChange={e => setNom(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Adresse email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Code d'inscription privé</label>
            <input type="password" value={secret} onChange={e => setSecret(e.target.value)} required />
          </div>
          {error && <div className="alert-error">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Enregistrement...' : "S'inscrire"}
          </button>
        </form>
      </div>
    </div>
  );
}

