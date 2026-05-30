import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Transfer() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    fromAccountNumber: '',
    toAccountNumber: '',
    amount: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/accounts/my').then((res) => {
      const active = (res.data || []).filter((a) => a.status === 'ACTIVE');
      setAccounts(active);
      if (active.length > 0) {
        setForm((f) => ({ ...f, fromAccountNumber: active[0].accountNumber }));
      }
    }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fromAccountNumber || !form.toAccountNumber) {
      setError('Please fill in all account fields.');
      return;
    }
    if (form.fromAccountNumber === form.toAccountNumber) {
      setError('Source and destination accounts cannot be the same.');
      return;
    }
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    const fromAccount = accounts.find((a) => a.accountNumber === form.fromAccountNumber);
    if (fromAccount && amount > fromAccount.balance) {
      setError('Insufficient balance in the source account.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/transactions/transfer', {
        fromAccountNumber: form.fromAccountNumber,
        toAccountNumber: form.toAccountNumber,
        amount: amount,
        description: form.description || 'Transfer',
      });
      setSuccess(`Successfully transferred $${amount.toFixed(2)} to account ${form.toAccountNumber}`);
      setForm({ ...form, toAccountNumber: '', amount: '', description: '' });
      setTimeout(() => navigate('/transactions'), 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Transfer failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fromAccount = accounts.find((a) => a.accountNumber === form.fromAccountNumber);

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Transfer Funds</h2>
          <p className="page-subtitle">Send money between accounts</p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {fromAccount && (
          <div style={{
            background: 'var(--blue-light)',
            padding: '14px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: '600' }}>From Account</div>
              <div style={{ fontSize: '14px', color: '#1e40af', fontFamily: 'monospace' }}>{fromAccount.accountNumber}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: '600' }}>Available Balance</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#1e40af' }}>
                ${(fromAccount.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">From Account *</label>
            <select
              name="fromAccountNumber"
              value={form.fromAccountNumber}
              onChange={handleChange}
              className="form-control"
              required
            >
              <option value="">-- Select Source Account --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.accountNumber}>
                  {acc.accountNumber} — {acc.accountType} (${(acc.balance || 0).toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">To Account Number *</label>
            <input
              type="text"
              name="toAccountNumber"
              value={form.toAccountNumber}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter destination account number"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Amount (USD) *</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              className="form-control"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              required
            />
            {fromAccount && (
              <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>
                Maximum: ${(fromAccount.balance || 0).toFixed(2)}
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="form-control"
              placeholder="Optional transfer description"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Processing...' : '↔️ Transfer Funds'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Transfer;
