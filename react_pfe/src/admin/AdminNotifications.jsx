import React, { useState, useEffect } from 'react';
import { Bell, Trash2, Search, Check, X, AlertCircle, User, Calendar } from 'lucide-react';
import api from '../api/axios';
import './admin.css';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRead, setFilterRead] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('notifications/');
      // Handle both paginated and non-paginated responses
      const notificationsList = Array.isArray(data) ? data : (data.results || []);
      setNotifications(notificationsList);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`notifications/${id}/`, { is_read: true });
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Error marking as read:', error);
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('notifications/mark_all_read/');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      alert('Toutes les notifications marquées comme lues');
    } catch (error) {
      console.error('Error marking all as read:', error);
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`notifications/${id}/`);
      setNotifications(notifications.filter(n => n.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting notification:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete('notifications/clear_all/');
      setNotifications([]);
      alert('Toutes les notifications supprimées');
    } catch (error) {
      console.error('Error clearing notifications:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = (n.message || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (n.user_email || n.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterRead === 'all' || 
                          (filterRead === 'read' && n.is_read) || 
                          (filterRead === 'unread' && !n.is_read);
    return matchesSearch && matchesFilter;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="dashboard-container">
      <main className="content">
        <div className="page-header">
          <div>
            <h1>Gestion des Notifications</h1>
            <p>Gérez toutes les notifications de la plateforme</p>
          </div>
          <div className="header-actions">
            <button className="btn-create" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
              <Check size={20} /> Tout marquer comme lu
            </button>
            <button className="btn-delete" onClick={handleClearAll} disabled={notifications.length === 0}>
              <Trash2 size={20} /> Tout supprimer
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon users">
              <Bell size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : notifications.length}</h3>
              <p>Total</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon candidatures">
              <AlertCircle size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : unreadCount}</h3>
              <p>Non lues</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon universities">
              <Check size={24} />
            </div>
            <div>
              <h3>{loading ? '...' : notifications.length - unreadCount}</h3>
              <p>Lues</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Rechercher par message ou utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="filter-select" 
            value={filterRead} 
            onChange={(e) => setFilterRead(e.target.value)}
          >
            <option value="all">Toutes</option>
            <option value="unread">Non lues</option>
            <option value="read">Lues</option>
          </select>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Chargement des notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="no-results">
            <Bell size={48} />
            <h3>Aucune notification trouvée</h3>
            <p>Essayez de modifier vos filtres</p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map(notification => (
              <div 
                key={notification.id} 
                className={`notification-card ${notification.is_read ? 'read' : 'unread'}`}
              >
                <div className="notification-icon">
                  {notification.is_read ? <Bell size={24} /> : <AlertCircle size={24} />}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <span className="notification-user">
                      <User size={14} /> {notification.user_email || notification.user?.email || notification.user || 'Utilisateur'}
                    </span>
                    <span className="notification-date">
                      <Calendar size={14} /> 
                      {notification.date ? new Date(notification.date).toLocaleString('fr-FR') : 'N/A'}
                    </span>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                  <div className="notification-status">
                    {notification.is_read ? (
                      <span className="status-badge read">Lue</span>
                    ) : (
                      <span className="status-badge unread">Non lue</span>
                    )}
                  </div>
                </div>
                <div className="notification-actions">
                  {!notification.is_read && (
                    <button 
                      className="btn-view" 
                      onClick={() => handleMarkAsRead(notification.id)}
                      title="Marquer comme lue"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button 
                    className="btn-delete-icon" 
                    onClick={() => setDeleteConfirm(notification)}
                    title="Supprimer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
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

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-confirm" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon warning">
              <AlertCircle size={48} />
            </div>
            <h2>Confirmer la suppression</h2>
            <p>Êtes-vous sûr de vouloir supprimer cette notification ?</p>
            <p className="warning-text">Cette action est irréversible.</p>
            <div className="confirm-actions">
              <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Annuler</button>
              <button className="btn-confirm-delete" onClick={() => handleDelete(deleteConfirm.id)}>
                <Trash2 size={18} />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;
