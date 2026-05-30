import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

const typeColors = {
  SAVINGS: { bg: '#d1fae5', color: '#065f46' },
  CURRENT: { bg: '#dbeafe', color: '#1e40af' },
  FIXED_DEPOSIT: { bg: '#fef3c7', color: '#92400e' },
};

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/accounts/my');
      setAccounts(res.data || []);
    } catch (err) {
      setError('Failed to load accounts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Accounts</h2>
          <p className="page-subtitle">Manage your bank accounts</p>
        </div>
        <Link to="/accounts/new" className="btn btn-gold">
          ➕ Open New Account
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {accounts.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">💳</div>
            <div className="empty-state-text">No accounts found</div>
            <div className="empty-state-sub">Open your first account to get started</div>
            <div style={{ marginTop: '16px' }}>
              <Link to="/accounts/new" className="btn btn-gold">
                Open Account
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="accounts-grid">
          {accounts.map((account) => {
            const typeStyle = typeColors[account.accountType] || { bg: '#f1f5f9', color: '#475569' };
            return (
              <div className="account-card" key={account.id}>
                <div className="account-card-header">
                  <div>
                    <div
                      className="account-card-type"
                      style={{ color: typeStyle.color }}
                    >
                      {account.accountType?.replace('_', ' ')}
                    </div>
                    <div className="account-card-number">
                      {account.accountNumber}
                    </div>
                  </div>
                  <span
                    className="badge"
                    style={{ background: typeStyle.bg, color: typeStyle.color }}
                  >
                    {account.status}
                  </span>
                </div>

                <div className="account-card-balance-label">Available Balance</div>
                <div className="account-card-balance">
                  <span className="account-card-currency">$</span>
                  {(account.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>

                <div className="account-card-footer">
                  <span>Holder: {account.accountHolderName}</span>
                  <span>Opened: {formatDate(account.createdAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Accounts;
