import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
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
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getTransactionBadge(type) {
  const map = {
    DEPOSIT: { cls: 'badge-green', label: 'Deposit' },
    WITHDRAWAL: { cls: 'badge-red', label: 'Withdrawal' },
    TRANSFER: { cls: 'badge-blue', label: 'Transfer' },
  };
  return map[type] || { cls: 'badge-gray', label: type };
}

function Dashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [accRes, txRes] = await Promise.all([
        api.get('/accounts/my'),
        api.get('/transactions/my'),
      ]);
      setAccounts(accRes.data || []);
      setTransactions((txRes.data || []).slice(0, 5));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
  const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE').length;

  if (loading) return <Loader />;

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0a1628 0%, #1a3a5c 100%)',
        borderRadius: '16px',
        padding: '28px 32px',
        marginBottom: '24px',
        color: 'white',
      }}>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.65)', marginBottom: '4px' }}>
          Welcome back
        </p>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>
          {user?.email}
        </h2>
        <span style={{
          fontSize: '12px',
          background: '#f59e0b',
          color: '#0a1628',
          padding: '2px 10px',
          borderRadius: '20px',
          fontWeight: '700',
        }}>
          {user?.role}
        </span>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon gold">💰</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{formatCurrency(totalBalance)}</div>
            <div className="stat-card-label">Total Balance</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon blue">💳</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{accounts.length}</div>
            <div className="stat-card-label">Total Accounts</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon green">✅</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{activeAccounts}</div>
            <div className="stat-card-label">Active Accounts</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon red">📋</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{transactions.length}</div>
            <div className="stat-card-label">Recent Transactions</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">Quick Actions</h3>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/deposit" className="btn btn-success">
            📥 Deposit
          </Link>
          <Link to="/withdraw" className="btn btn-danger">
            📤 Withdraw
          </Link>
          <Link to="/transfer" className="btn btn-primary">
            ↔️ Transfer
          </Link>
          <Link to="/accounts/new" className="btn btn-gold">
            ➕ Open Account
          </Link>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Transactions</h3>
          <Link to="/transactions" className="btn btn-outline btn-sm">
            View All
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">No transactions yet</div>
            <div className="empty-state-sub">Your recent transactions will appear here</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const badge = getTransactionBadge(tx.transactionType || tx.type);
                  const rowClass = `tx-row-${(tx.transactionType || tx.type || '').toLowerCase()}`;
                  return (
                    <tr key={tx.id} className={rowClass}>
                      <td>
                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                      </td>
                      <td style={{ color: 'var(--gray-600)', maxWidth: '200px' }}>
                        {tx.description || '-'}
                      </td>
                      <td className={`money tx-amount-${(tx.transactionType || tx.type || '').toLowerCase()}`}>
                        {formatCurrency(tx.amount)}
                      </td>
                      <td>
                        <span className={`badge ${tx.status === 'SUCCESS' || tx.status === 'COMPLETED' ? 'badge-green' : 'badge-gray'}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '13px' }}>
                        {formatDate(tx.createdAt || tx.transactionDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
