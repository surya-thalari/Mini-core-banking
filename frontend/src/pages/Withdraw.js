import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Withdraw() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    accountNumber: '',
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
        setForm((f) => ({ ...f, accountNumber: active[0].accountNumber }));
      }
    }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.accountNumber) {
      setError('Please select an account.');
      return;
    }
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    const selectedAccount = accounts.find((a) => a.accountNumber === form.accountNumber);
    if (selectedAccount && amount > selectedAccount.balance) {
      setError('Insufficient balance. Please enter an amount within your available balance.');
      return;
    }

    setLoading(true);
    try {
      await api.put('/transactions/withdraw', {
        accountNumber: form.accountNumber,
        amount: amount,
        description: form.description || 'Withdrawal',
      });
      setSuccess(`Successfully withdrew $${amount.toFixed(2)} from account ${form.accountNumber}`);
      setForm({ ...form, amount: '', description: '' });
      setTimeout(() => navigate('/accounts'), 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Withdrawal failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedAccount = accounts.find((a) => a.accountNumber === form.accountNumber);

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Withdraw Funds</h2>
          <p className="page-subtitle">Withdraw money from your account</p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {selectedAccount && (
          <div style={{
            background: 'var(--red-light)',
            padding: '14px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: '12px', color: '#991b1b', fontWeight: '600' }}>Selected Account</div>
              <div style={{ fontSize: '14px', color: '#991b1b', fontFamily: 'monospace' }}>{selectedAccount.accountNumber}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#991b1b', fontWeight: '600' }}>Available Balance</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#991b1b' }}>
                ${(selectedAccount.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Account *</label>
            <select
              name="accountNumber"
              value={form.accountNumber}
              onChange={handleChange}
              className="form-control"
              required
            >
              <option value="">-- Select Account --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.accountNumber}>
                  {acc.accountNumber} — {acc.accountType} (${(acc.balance || 0).toFixed(2)})
                </option>
              ))}
            </select>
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
              max={selectedAccount?.balance || undefined}
              required
            />
            {selectedAccount && (
              <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>
                Maximum: ${(selectedAccount.balance || 0).toFixed(2)}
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
              placeholder="Optional description"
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
              className="btn btn-danger"
              disabled={loading}
            >
              {loading ? 'Processing...' : '📤 Withdraw Funds'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Withdraw;
