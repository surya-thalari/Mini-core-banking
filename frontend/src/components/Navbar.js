import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/accounts': 'My Accounts',
  '/accounts/new': 'Open New Account',
  '/deposit': 'Deposit Funds',
  '/withdraw': 'Withdraw Funds',
  '/transfer': 'Transfer Funds',
  '/transactions': 'Transaction History',
  '/notifications': 'Notifications',
  '/admin/accounts': 'All Accounts',
  '/admin/transactions': 'All Transactions',
};

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  const title = pageTitles[location.pathname] || 'CoreBank';

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // silently fail
    }
  };

  return (
    <nav className="navbar">
      <h1 className="navbar-title">{title}</h1>
      <div className="navbar-actions">
        <Link to="/notifications" className="notification-bell" title="Notifications">
          🔔
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>
        <button className="btn-logout" onClick={logout}>
          <span>⬅</span> Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
