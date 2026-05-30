import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function CreateAccount() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    accountHolderName: '',
    accountType: 'SAVINGS',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.accountHolderName.trim()) {
      setError('Account holder name is required.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/accounts', form);
      setSuccess(`Account created successfully! Account number: ${res.data.accountNumber}`);
      setTimeout(() => navigate('/accounts'), 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Open New Account</h2>
          <p className="page-subtitle">Create a new bank account</p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Account Holder Name *</label>
            <input
              type="text"
              name="accountHolderName"
              value={form.accountHolderName}
              onChange={handleChange}
              className="form-control"
              placeholder="Full legal name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Account Type *</label>
            <select
              name="accountType"
              value={form.accountType}
              onChange={handleChange}
              className="form-control"
            >
              <option value="SAVINGS">Savings Account</option>
              <option value="CURRENT">Current Account</option>
              <option value="FIXED_DEPOSIT">Fixed Deposit Account</option>
            </select>
          </div>

          <div style={{ marginTop: '8px', padding: '16px', background: 'var(--gray-50)', borderRadius: '8px', marginBottom: '24px' }}>
            <p style={{ fontSize: '13px', color: 'var(--gray-600)', fontWeight: '500' }}>Account Type Information:</p>
            {form.accountType === 'SAVINGS' && (
              <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '6px' }}>
                Savings accounts offer interest on your deposits. Ideal for personal savings goals.
              </p>
            )}
            {form.accountType === 'CURRENT' && (
              <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '6px' }}>
                Current accounts are designed for frequent transactions. No limit on withdrawals.
              </p>
            )}
            {form.accountType === 'FIXED_DEPOSIT' && (
              <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '6px' }}>
                Fixed deposits offer higher interest rates for a fixed period. Best for long-term savings.
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/accounts')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-gold"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Open Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateAccount;
