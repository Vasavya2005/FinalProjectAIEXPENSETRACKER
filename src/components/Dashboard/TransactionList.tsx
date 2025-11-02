import { TransactionWithDetails } from '../../services/transactionService';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface TransactionListProps {
  transactions: TransactionWithDetails[];
  onRefresh: () => void;
}

export function TransactionList({ transactions }: TransactionListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (transactions.length === 0) {
    return (
      <div className="empty-transactions">
        <p>No transactions yet. Add your first transaction to get started.</p>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      {transactions.slice(0, 10).map((transaction) => (
        <div key={transaction.id} className="transaction-item">
          <div className="transaction-icon" style={{ backgroundColor: transaction.categories.color + '20' }}>
            {transaction.type === 'income' ? (
              <ArrowUpCircle size={20} color={transaction.categories.color} />
            ) : (
              <ArrowDownCircle size={20} color={transaction.categories.color} />
            )}
          </div>
          <div className="transaction-details">
            <p className="transaction-description">{transaction.description}</p>
            <p className="transaction-meta">
              {transaction.categories.name} • {transaction.bank_accounts.account_name}
            </p>
          </div>
          <div className="transaction-right">
            <p className={`transaction-amount ${transaction.type}`}>
              {transaction.type === 'income' ? '+' : '-'}${Number(transaction.amount).toFixed(2)}
            </p>
            <p className="transaction-date">{formatDate(transaction.transaction_date)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
