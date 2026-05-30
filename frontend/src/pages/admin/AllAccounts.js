import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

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

function AllAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    api.get('/accounts')
      .then((res) => setAccounts(res.data || []))
      .catch(() => setError('Failed to load accounts.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = accounts.filter((acc) => {
    const matchSearch = !search ||
      acc.accountNumber?.toLowerCase().includes(search.toLowerCase()) ||
      acc.accountHolderName?.toLowerCase().includes(search.toLowerCase()) ||
      acc.userEmail?.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'ALL' || acc.accountType === typeFilter;
    const matchStatus = statusFilter === 'ALL' || acc.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const totalBalance = filtered.reduce((sum, a) => sum + (a.balance || 0), 0);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">All Accounts</h2>
          <p className="page-subtitle">Admin view — all customer accounts</p>
        </div>
        <div style={{
          background: 'var(--gold)',
          color: 'var(--navy)',
          padding: '8px 20px',
          borderRadius: '8px',
          fontWeight: '700',
          fontSize: '14px',
        }}>
          Total: {formatCurrency(totalBalance)}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card">
          <div className="stat-card-icon blue">🏦</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{accounts.length}</div>
            <div className="stat-card-label">Total Accounts</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green">✅</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{accounts.filter(a => a.status === 'ACTIVE').length}</div>
            <div className="stat-card-label">Active</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon gold">💰</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{formatCurrency(totalBalance)}</div>
            <div className="stat-card-label">Total Balance (Filtered)</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search by account #, name, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control"
          style={{ maxWidth: '300px' }}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="form-control"
          style={{ maxWidth: '180px' }}
        >
          <option value="ALL">All Types</option>
          <option value="SAVINGS">Savings</option>
          <option value="CURRENT">Current</option>
          <option value="FIXED_DEPOSIT">Fixed Deposit</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-control"
          style={{ maxWidth: '150px' }}
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="CLOSED">Closed</option>
        </select>
        <span style={{ fontSize: '13px', color: 'var(--gray-500)', marginLeft: 'auto' }}>
          {filtered.length} account{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-text">No accounts found</div>
            <div className="empty-state-sub">Try adjusting your search or filters</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Account Number</th>
                  <th>Holder Name</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((acc) => (
                  <tr key={acc.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '13px', fontWeight: '600' }}>
                      {acc.accountNumber}
                    </td>
                    <td style={{ fontWeight: '500' }}>{acc.accountHolderName}</td>
                    <td style={{ color: 'var(--gray-500)', fontSize: '13px' }}>{acc.userEmail || '-'}</td>
                    <td>
                      <span className={`badge ${acc.accountType === 'SAVINGS' ? 'badge-green' : acc.accountType === 'CURRENT' ? 'badge-blue' : 'badge-gold'}`}>
                        {acc.accountType?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="money" style={{ fontWeight: '700', color: 'var(--navy)' }}>
                      {formatCurrency(acc.balance)}
                    </td>
                    <td>
                      <span className={`badge ${acc.status === 'ACTIVE' ? 'badge-green' : acc.status === 'CLOSED' ? 'badge-red' : 'badge-gray'}`}>
                        {acc.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--gray-500)', fontSize: '13px' }}>
                      {formatDate(acc.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllAccounts;
