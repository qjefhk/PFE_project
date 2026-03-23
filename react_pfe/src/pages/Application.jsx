import React, { useState } from 'react';

import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';

const Application = () => {
  const [offerId, setOfferId] = useState('');
  const [message, setMessage] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [coverLetterFile, setCoverLetterFile] = useState(null);
  const { user } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    if (!user) return;
    const formData = new FormData();
    formData.append('offre', offerId);
    formData.append('message', message);
    if (cvFile) formData.append('cv', cvFile);
    if (coverLetterFile) formData.append('cover_letter', coverLetterFile);

    try {
      await api.post('candidatures/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert('Candidature envoyée');
      setOfferId('');
      setMessage('');
      setCvFile(null);
      setCoverLetterFile(null);
    } catch (error) {
      console.error(error);
      alert('Erreur lors de l envoi');
    }
  };

  return (
    <div className="page-container" style={{ padding: '1rem' }}>
      <h1>Postuler à une offre</h1>
      {!user ? <p>Connectez-vous pour postuler.</p> : (
        <form onSubmit={submit} style={{ maxWidth: '480px', display: 'grid', gap: '0.8rem' }}>
          <label>Offer ID<input type="text" value={offerId} onChange={(e) => setOfferId(e.target.value)} required /></label>
          <label>Message<textarea value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          <label>CV<input type="file" onChange={(e) => setCvFile(e.target.files[0])} /></label>
          <label>Lettre de motivation<input type="file" onChange={(e) => setCoverLetterFile(e.target.files[0])} /></label>
          <button type="submit">Envoyer candidature</button>
        </form>
      )}
    </div>
  );
};

export default Application;
