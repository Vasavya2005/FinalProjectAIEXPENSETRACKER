import { useState } from 'react';
import { X } from 'lucide-react';
import { bankAccountService } from '../../services/bankAccountService';

interface BankAccountModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function BankAccountModal({ onClose, onSuccess }: BankAccountModalProps) {
  const [formData, setFormData] = useState({
    account_name: '',
    account_number: '',
    bank_name: '',
    account_type: 'Savings',
    balance: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await bankAccountService.create(formData);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to add bank account');
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'balance' ? parseFloat(value) || 0 : value,
    }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Bank Account</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="account_name">Account Name</label>
            <input
              id="account_name"
              name="account_name"
              type="text"
              value={formData.account_name}
              onChange={handleChange}
              required
              placeholder="My Savings Account"
            />
          </div>

          <div className="form-group">
            <label htmlFor="bank_name">Bank Name</label>
            <input
              id="bank_name"
              name="bank_name"
              type="text"
              value={formData.bank_name}
              onChange={handleChange}
              required
              placeholder="Chase Bank"
            />
          </div>

          <div className="form-group">
            <label htmlFor="account_number">Account Number</label>
            <input
              id="account_number"
              name="account_number"
              type="text"
              value={formData.account_number}
              onChange={handleChange}
              required
              placeholder="****1234"
            />
          </div>

          <div className="form-group">
            <label htmlFor="account_type">Account Type</label>
            <select
              id="account_type"
              name="account_type"
              value={formData.account_type}
              onChange={handleChange}
            >
              <option value="Savings">Savings</option>
              <option value="Checking">Checking</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Investment">Investment</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="balance">Initial Balance</label>
            <input
              id="balance"
              name="balance"
              type="number"
              step="0.01"
              value={formData.balance}
              onChange={handleChange}
              placeholder="0.00"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
