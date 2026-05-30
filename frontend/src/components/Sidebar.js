import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const isCustomerOrStaff = ['CUSTOMER', 'STAFF', 'ADMIN'].includes(user.role);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-logo">
          <div className="sidebar-brand-icon">C</div>
          <div>
            <div className="sidebar-brand-name">CoreBank</div>
            <div className="sidebar-brand-tagline">Banking System</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>

        <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-link-icon">📊</span>
          Dashboard
        </NavLink>

        {isCustomerOrStaff && (
          <>
            <div className="nav-section-label">Accounts</div>
            <NavLink to="/accounts" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">💳</span>
              My Accounts
            </NavLink>
            <NavLink to="/accounts/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">➕</span>
              Open Account
            </NavLink>

            <div className="nav-section-label">Transactions</div>
            <NavLink to="/deposit" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">📥</span>
              Deposit
            </NavLink>
            <NavLink to="/withdraw" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">📤</span>
              Withdraw
            </NavLink>
            <NavLink to="/transfer" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">↔️</span>
              Transfer
            </NavLink>
          </>
        )}

        <div className="nav-section-label">History</div>
        <NavLink to="/transactions" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-link-icon">📋</span>
          Transactions
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-link-icon">🔔</span>
          Notifications
        </NavLink>

        {isAdmin && (
          <>
            <div className="nav-section-label">Admin</div>
            <NavLink to="/admin/accounts" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">🏦</span>
              All Accounts
            </NavLink>
            <NavLink to="/admin/transactions" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-link-icon">📑</span>
              All Transactions
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user.email ? user.email[0].toUpperCase() : 'U'}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-email">{user.email}</div>
            <div className="sidebar-user-role">{user.role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
