import React, { useEffect, useState } from 'react';
import { Bell, Check, Trash2, X, Mail, MailOpen, Briefcase, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../api/axios';

const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const getNotificationIcon = (message) => {
    const msg = message?.toLowerCase() || '';
    if (msg.includes('accepté') || msg.includes('acceptée')) return <CheckCircle size={20} className="notif-icon success" />;
    if (msg.includes('refusé') || msg.includes('refusée')) return <XCircle size={20} className="notif-icon error" />;
    if (msg.includes('entretien')) return <Clock size={20} className="notif-icon warning" />;
    if (msg.includes('candidature')) return <Briefcase size={20} className="notif-icon info" />;
    if (msg.includes('offre')) return <Briefcase size={20} className="notif-icon offer" />;
    if (msg.includes('conseil')) return <AlertCircle size={20} className="notif-icon advice" />;
    return <Bell size={20} className="notif-icon default" />;
};

const ChercheurNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNotif, setSelectedNotif] = useState(null);
    const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('notifications/');
            const list = data.results || data;
            setNotifications(Array.isArray(list) ? list : []);
        } catch (error) {
            console.error('Erreur lors du chargement des notifications:', error);
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.patch(`notifications/${id}/`, { is_read: true });
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (error) {
            console.error('Erreur lors du marquage comme lu:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const unreadNotifications = notifications.filter(n => !n.is_read);
            await Promise.all(unreadNotifications.map(n => api.patch(`notifications/${n.id}/`, { is_read: true })));
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (error) {
            console.error('Erreur lors du marquage de toutes les notifications:', error);
        }
    };

    const deleteNotification = async (id) => {
        try {
            await api.delete(`notifications/${id}/`);
            setNotifications(prev => prev.filter(n => n.id !== id));
            if (selectedNotif?.id === id) setSelectedNotif(null);
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
        }
    };

    const clearAllNotifications = async () => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) return;
        try {
            await Promise.all(notifications.map(n => api.delete(`notifications/${n.id}/`)));
            setNotifications([]);
            setSelectedNotif(null);
        } catch (error) {
            console.error('Erreur lors de la suppression de toutes les notifications:', error);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return !n.is_read;
        if (filter === 'read') return n.is_read;
        return true;
    });

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <div className="dashboard-container">
            <main className="content">
                <div className="welcome-card">
                    <div className="header-flex">
                        <div>
                            <h2>Mes Notifications</h2>
                            <p>Restez informé des mises à jour sur vos candidatures et activités.</p>
                        </div>
                        <div className="stats-mini">
                            <div className="stat-item">
                                <span className="stat-num">{unreadCount}</span>
                                <span className="stat-label">Non lues</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="filter-tabs">
                    <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                        Toutes ({notifications.length})
                    </button>
                    <button className={`filter-tab ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>
                        Non lues ({unreadCount})
                    </button>
                    <button className={`filter-tab ${filter === 'read' ? 'active' : ''}`} onClick={() => setFilter('read')}>
                        Lues ({notifications.length - unreadCount})
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="action-bar">
                    <button className="action-btn" onClick={markAllAsRead} disabled={unreadCount === 0}>
                        <MailOpen size={16} />
                        Tout marquer comme lu
                    </button>
                    <button className="action-btn danger" onClick={clearAllNotifications} disabled={notifications.length === 0}>
                        <Trash2 size={16} />
                        Tout supprimer
                    </button>
                </div>

                {loading ? (
                    <div className="loading">
                        <p>Chargement des notifications...</p>
                    </div>
                ) : filteredNotifications.length === 0 ? (
                    <div className="no-results">
                        <Bell size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                        <p>{filter === 'all' ? 'Aucune notification pour le moment.' : 'Aucune notification dans cette catégorie.'}</p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {filteredNotifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`notification-card ${!notification.is_read ? 'unread' : ''}`}
                                onClick={() => {
                                    setSelectedNotif(notification);
                                    if (!notification.is_read) markAsRead(notification.id);
                                }}
                            >
                                <div className="notif-icon-wrapper">
                                    {getNotificationIcon(notification.message)}
                                </div>
                                <div className="notif-content">
                                    <p className="notif-message">{notification.message}</p>
                                    <span className="notif-date">{formatDate(notification.date)}</span>
                                </div>
                                <div className="notif-status">
                                    {!notification.is_read ? (
                                        <span className="unread-dot"></span>
                                    ) : (
                                        <Check size={14} className="read-icon" />
                                    )}
                                </div>
                                <button
                                    className="delete-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteNotification(notification.id);
                                    }}
                                    title="Supprimer"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal Détails Notification */}
                {selectedNotif && (
                    <div className="modal-overlay" onClick={() => setSelectedNotif(null)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <button className="modal-close" onClick={() => setSelectedNotif(null)}>
                                <X size={24} />
                            </button>

                            <div className="modal-header">
                                <div className="notif-icon-large">
                                    {getNotificationIcon(selectedNotif.message)}
                                </div>
                                <h2>Détail de la notification</h2>
                                <span className={`status-badge ${selectedNotif.is_read ? 'read' : 'unread'}`}>
                                    {selectedNotif.is_read ? 'Lue' : 'Non lue'}
                                </span>
                            </div>

                            <div className="modal-body">
                                <div className="detail-section">
                                    <h3>Message</h3>
                                    <p className="detail-message">{selectedNotif.message}</p>
                                </div>

                                <div className="detail-row">
                                    <div className="detail-item">
                                        <span className="label">Date de réception</span>
                                        <span className="value">{formatDate(selectedNotif.date)}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">ID Notification</span>
                                        <span className="value">#{selectedNotif.id}</span>
                                    </div>
                                </div>

                                <div className="modal-actions">
                                    {!selectedNotif.is_read && (
                                        <button className="btn-primary" onClick={() => markAsRead(selectedNotif.id)}>
                                            <Check size={16} />
                                            Marquer comme lu
                                        </button>
                                    )}
                                    <button className="btn-danger" onClick={() => deleteNotification(selectedNotif.id)}>
                                        <Trash2 size={16} />
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <footer>
                <div className="footer-logo">
                    <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <span>AcademiaConnect</span>
                </div>
                <p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p>
            </footer>

            <style>{`
        .dashboard-container {
          min-height: 100vh;
          background: #020617;
          color: white;
        }

        .content { padding: 2rem; max-width: 1200px; margin: 0 auto; width: 100%; }

        .welcome-card { 
          background: linear-gradient(135deg, rgba(30, 41, 59, 0.4), rgba(15, 23, 42, 0.6)); 
          border: 1px solid rgba(51, 65, 85, 0.5); 
          border-radius: 1rem; 
          padding: 2rem; 
          margin-bottom: 1.5rem; 
        }
        
        .header-flex { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
        }

        .stats-mini { 
          background: rgba(59, 130, 246, 0.1); 
          border-radius: 0.75rem; 
          padding: 1rem 1.5rem; 
          border: 1px solid rgba(59, 130, 246, 0.2); 
        }
        
        .stat-num { 
          display: block; 
          font-size: 1.5rem; 
          font-weight: bold; 
          color: #3b82f6; 
          line-height: 1; 
        }
        
        .stat-label { 
          font-size: 0.75rem; 
          color: #94a3b8; 
          text-transform: uppercase; 
        }

        /* Filter Tabs */
        .filter-tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .filter-tab {
          padding: 0.6rem 1.2rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.5rem;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
        }

        .filter-tab:hover {
          background: rgba(59, 130, 246, 0.1);
          border-color: #3b82f6;
          color: #3b82f6;
        }

        .filter-tab.active {
          background: rgba(59, 130, 246, 0.15);
          border-color: #3b82f6;
          color: #3b82f6;
        }

        /* Action Bar */
        .action-bar {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.5rem;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
        }

        .action-btn:hover:not(:disabled) {
          background: rgba(59, 130, 246, 0.1);
          border-color: #3b82f6;
          color: #3b82f6;
        }

        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .action-btn.danger:hover:not(:disabled) {
          background: rgba(239, 68, 68, 0.1);
          border-color: #ef4444;
          color: #ef4444;
        }

        /* Loading & No Results */
        .loading {
          padding: 3rem;
          text-align: center;
          color: #94a3b8;
        }

        .no-results {
          padding: 3rem;
          text-align: center;
          color: #94a3b8;
        }

        /* Notifications List */
        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .notification-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .notification-card:hover {
          background: rgba(30, 41, 59, 0.7);
          border-color: #3b82f6;
          transform: translateX(4px);
        }

        .notification-card.unread {
          background: rgba(59, 130, 246, 0.08);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .notif-icon-wrapper {
          flex-shrink: 0;
        }

        .notif-icon {
          padding: 0.5rem;
          border-radius: 0.5rem;
        }

        .notif-icon.success { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
        .notif-icon.error { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .notif-icon.warning { background: rgba(251, 191, 36, 0.1); color: #fbbf24; }
        .notif-icon.info { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .notif-icon.default { background: rgba(148, 163, 184, 0.1); color: #94a3b8; }
        .notif-icon.offer { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .notif-icon.advice { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

        .notif-content {
          flex: 1;
          min-width: 0;
        }

        .notif-message {
          margin: 0;
          font-size: 0.95rem;
          color: #e2e8f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .notification-card.unread .notif-message {
          font-weight: 500;
          color: #f8fafc;
        }

        .notif-date {
          font-size: 0.8rem;
          color: #64748b;
        }

        .notif-status {
          flex-shrink: 0;
        }

        .unread-dot {
          display: block;
          width: 8px;
          height: 8px;
          background: #3b82f6;
          border-radius: 50%;
        }

        .read-icon {
          color: #22c55e;
        }

        .delete-btn {
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 0.5rem;
          transition: all 0.2s;
          opacity: 0;
        }

        .notification-card:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .modal-content {
          background: #1e293b;
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 1.5rem;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .modal-close {
          position: absolute;
          top: 1.25rem;
          right: 1.25rem;
          background: rgba(239, 68, 68, 0.1);
          border: none;
          color: #ef4444;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 0.2s;
        }

        .modal-close:hover {
          background: #ef4444;
          color: white;
        }

        .modal-header {
          padding: 2rem 2rem 1.5rem;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
          text-align: center;
        }

        .notif-icon-large {
          margin-bottom: 1rem;
        }

        .notif-icon-large svg {
          width: 48px;
          height: 48px;
          padding: 0.75rem;
          border-radius: 1rem;
          background: rgba(59, 130, 246, 0.1);
        }

        .modal-header h2 {
          margin: 0 0 0.75rem 0;
          font-size: 1.25rem;
        }

        .status-badge {
          display: inline-block;
          padding: 0.3rem 0.8rem;
          border-radius: 2rem;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .status-badge.read {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }

        .status-badge.unread {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .modal-body { padding: 1.5rem 2rem 2rem; }

        .detail-section {
          margin-bottom: 1.5rem;
        }

        .detail-section h3 {
          font-size: 0.875rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.75rem;
        }

        .detail-message {
          font-size: 1rem;
          line-height: 1.6;
          color: #e2e8f0;
          margin: 0;
        }

        .detail-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .detail-item {
          background: rgba(30, 41, 59, 0.5);
          padding: 1rem;
          border-radius: 0.5rem;
        }

        .label {
          display: block;
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
          letter-spacing: 0.05em;
        }

        .value {
          color: #e2e8f0;
          font-size: 0.9rem;
        }

        .modal-actions {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-primary, .btn-danger {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          border-radius: 0.75rem;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          flex: 1;
          justify-content: center;
        }

        .btn-primary {
          background: #3b82f6;
          color: white;
        }

        .btn-primary:hover {
          background: #2563eb;
        }

        .btn-danger {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .btn-danger:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        /* Footer */
        footer {
          padding: 2rem;
          border-top: 1px solid rgba(51, 65, 85, 0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          margin-top: 4rem;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: bold;
          color: #3b82f6;
          font-size: 0.9rem;
        }

        .footer-logo-icon {
          width: 12px;
          height: 12px;
        }

        footer p {
          color: #64748b;
          font-size: 0.85rem;
          text-align: center;
        }

        @media (max-width: 768px) {
          .header-flex {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .filter-tabs {
            overflow-x: auto;
            padding-bottom: 0.5rem;
          }

          .action-bar {
            flex-direction: column;
          }

          .notification-card {
            padding: 0.875rem 1rem;
          }

          .delete-btn {
            opacity: 1;
          }

          .detail-row {
            grid-template-columns: 1fr;
          }

          .modal-actions {
            flex-direction: column;
          }
        }
      `}</style>
        </div>
    );
};

export default ChercheurNotifications;
