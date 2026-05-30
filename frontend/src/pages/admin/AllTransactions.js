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
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function AllTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    api.get('/transactions')
      .then((res) => setTransactions(res.data || []))
      .catch(() => setError('Failed to load transactions.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter((tx) => {
    const type = tx.transactionType || tx.type || '';
    const matchSearch = !search ||
      tx.fromAccountNumber?.includes(search) ||
      tx.toAccountNumber?.includes(search) ||
      String(tx.id)?.includes(search) ||
      tx.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'ALL' || type === typeFilter;
    const matchStatus = statusFilter === 'ALL' || tx.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const totalVolume = filtered.reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const getBadgeInfo = (type) => {
    const map = {
      DEPOSIT: { cls: 'badge-green', rowCls: 'tx-row-deposit', amtCls: 'tx-amount-deposit' },
      WITHDRAWAL: { cls: 'badge-red', rowCls: 'tx-row-withdrawal', amtCls: 'tx-amount-withdrawal' },
      TRANSFER: { cls: 'badge-blue', rowCls: 'tx-row-transfer', amtCls: 'tx-amount-transfer' },
    };
    return map[type] || { cls: 'badge-gray', rowCls: '', amtCls: '' };
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">All Transactions</h2>
          <p className="page-subtitle">Admin view — complete transaction log</p>
        </div>
        <div style={{
          background: 'var(--navy)',
          color: 'white',
          padding: '8px 20px',
          borderRadius: '8px',
          fontWeight: '700',
          fontSize: '14px',
        }}>
          Volume: {formatCurrency(totalVolume)}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card">
          <div className="stat-card-icon blue">📋</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{transactions.length}</div>
            <div className="stat-card-label">Total Transactions</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green">📥</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{transactions.filter(t => (t.transactionType || t.type) === 'DEPOSIT').length}</div>
            <div className="stat-card-label">Deposits</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red">📤</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{transactions.filter(t => (t.transactionType || t.type) === 'WITHDRAWAL').length}</div>
            <div className="stat-card-label">Withdrawals</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon gold">↔️</div>
          <div className="stat-card-info">
            <div className="stat-card-value">{transactions.filter(t => (t.transactionType || t.type) === 'TRANSFER').length}</div>
            <div className="stat-card-label">Transfers</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search by account #, ID, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control"
          style={{ maxWidth: '320px' }}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="form-control"
          style={{ maxWidth: '180px' }}
        >
          <option value="ALL">All Types</option>
          <option value="DEPOSIT">Deposit</option>
          <option value="WITHDRAWAL">Withdrawal</option>
          <option value="TRANSFER">Transfer</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-control"
          style={{ maxWidth: '150px' }}
        >
          <option value="ALL">All Statuses</option>
          <option value="SUCCESS">Success</option>
          <option value="COMPLETED">Completed</option>
          <option value="FAILED">Failed</option>
          <option value="PENDING">Pending</option>
        </select>
        <span style={{ fontSize: '13px', color: 'var(--gray-500)', marginLeft: 'auto' }}>
          {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-text">No transactions found</div>
            <div className="empty-state-sub">Try adjusting your search or filters</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>From Account</th>
                  <th>To Account</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const type = tx.transactionType || tx.type || '';
                  const info = getBadgeInfo(type);
                  return (
                    <tr key={tx.id} className={info.rowCls}>
                      <td style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--gray-400)' }}>
                        #{tx.id}
                      </td>
                      <td>
                        <span className={`badge ${info.cls}`}>
                          {type.charAt(0) + type.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                        {tx.fromAccountNumber || '-'}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                        {tx.toAccountNumber || '-'}
                      </td>
                      <td className={`money ${info.amtCls}`}>
                        {formatCurrency(tx.amount)}
                      </td>
                      <td style={{ color: 'var(--gray-600)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {tx.description || '-'}
                      </td>
                      <td>
                        <span className={`badge ${tx.status === 'SUCCESS' || tx.status === 'COMPLETED' ? 'badge-green' : tx.status === 'FAILED' ? 'badge-red' : 'badge-gray'}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '13px', whiteSpace: 'nowrap' }}>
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

export default AllTransactions;
