import React, { useEffect, useState } from 'react';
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
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/transactions/my');
      setTransactions(res.data || []);
    } catch (err) {
      setError('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'ALL'
    ? transactions
    : transactions.filter((tx) => (tx.transactionType || tx.type) === filter);

  const getBadgeInfo = (type) => {
    const map = {
      DEPOSIT: { cls: 'badge-green', label: 'Deposit', rowCls: 'tx-row-deposit', amtCls: 'tx-amount-deposit' },
      WITHDRAWAL: { cls: 'badge-red', label: 'Withdrawal', rowCls: 'tx-row-withdrawal', amtCls: 'tx-amount-withdrawal' },
      TRANSFER: { cls: 'badge-blue', label: 'Transfer', rowCls: 'tx-row-transfer', amtCls: 'tx-amount-transfer' },
    };
    return map[type] || { cls: 'badge-gray', label: type, rowCls: '', amtCls: '' };
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Transaction History</h2>
          <p className="page-subtitle">View all your transactions</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['ALL', 'DEPOSIT', 'WITHDRAWAL', 'TRANSFER'].map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(f)}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '13px', color: 'var(--gray-500)', lineHeight: '32px' }}>
          {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">No transactions found</div>
            <div className="empty-state-sub">
              {filter === 'ALL' ? 'Your transaction history will appear here.' : `No ${filter.toLowerCase()} transactions found.`}
            </div>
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
                      <td style={{ fontSize: '12px', color: 'var(--gray-400)', fontFamily: 'monospace' }}>
                        #{tx.id}
                      </td>
                      <td>
                        <span className={`badge ${info.cls}`}>{info.label}</span>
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

export default Transactions;
