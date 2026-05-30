import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const typeIcons = {
  DEPOSIT: '💰',
  WITHDRAWAL: '📤',
  TRANSFER: '↔️',
  ACCOUNT: '🏦',
  GENERAL: '📣',
};

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications/my');
      setNotifications(res.data || []);
    } catch {
      setError('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setActionLoading(true);
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      setError('Failed to mark all as read.');
    } finally {
      setActionLoading(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">
            Notifications
            {unreadCount > 0 && (
              <span style={{
                marginLeft: '10px',
                background: 'var(--red)',
                color: 'white',
                borderRadius: '20px',
                padding: '2px 10px',
                fontSize: '13px',
                fontWeight: '700',
                verticalAlign: 'middle',
              }}>
                {unreadCount} new
              </span>
            )}
          </h2>
          <p className="page-subtitle">Your banking activity notifications</p>
        </div>
        {unreadCount > 0 && (
          <button
            className="btn btn-outline"
            onClick={handleMarkAllRead}
            disabled={actionLoading}
          >
            {actionLoading ? 'Marking...' : '✓ Mark All as Read'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {notifications.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <div className="empty-state-text">No notifications yet</div>
            <div className="empty-state-sub">Notifications from account activity will appear here</div>
          </div>
        </div>
      ) : (
        <div>
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
            >
              <div className={`notification-icon ${notif.type}`}>
                {typeIcons[notif.type] || '📣'}
              </div>

              <div className="notification-content">
                <div className="notification-title">{notif.title}</div>
                <div className="notification-message">{notif.message}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                  <span className="notification-time">{formatDate(notif.createdAt)}</span>
                  <span className={`badge badge-sm ${notif.type === 'DEPOSIT' ? 'badge-green' : notif.type === 'WITHDRAWAL' ? 'badge-red' : notif.type === 'TRANSFER' ? 'badge-blue' : 'badge-gray'}`}
                    style={{ fontSize: '10px', padding: '1px 8px' }}>
                    {notif.type}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                {!notif.isRead && (
                  <>
                    <div className="notification-unread-dot" />
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => handleMarkRead(notif.id)}
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      Mark read
                    </button>
                  </>
                )}
                {notif.isRead && (
                  <span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>✓ Read</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
