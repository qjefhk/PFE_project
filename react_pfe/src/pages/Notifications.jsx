import React, { useEffect, useState } from 'react';
import api from '../api/axios';

import { useAuth } from '../hooks/useAuth';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('notifications/');
        const list = data.results || data;
        setNotifications(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error('Erreur notifications', error);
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
            <h1>Notifications</h1>
            <p>Vos dernières notifications.</p>
          </div>
          <div>{user?.email}</div>
        </header>
        {loading ? <p>Chargement...</p> : (
          <div style={{ display: 'grid', gap: '0.8rem' }}>
            {notifications.length === 0 ? (
              <p>Aucune notification.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} style={{ background: n.is_read ? '#f8fafc' : '#eef2ff', borderRadius: '0.5rem', padding: '0.8rem', border: '1px solid #e2e8f0' }}>
                  <strong style={{ display: 'block' }}>{n.message}</strong>
                  <div style={{ fontSize: '0.8rem', color: '#475569' }}>{new Date(n.date).toLocaleString()}</div>
                  <div style={{ marginTop: '0.35rem', color: n.is_read ? '#10b981' : '#ef4444' }}>{n.is_read ? 'Lu' : 'Non lu'}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
  );
};

export default Notifications;
