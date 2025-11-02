import { Wallet, TrendingUp, TrendingDown, Receipt } from 'lucide-react';

interface StatsCardsProps {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  transactionCount: number;
}

export function StatsCards({ totalBalance, totalIncome, totalExpenses, transactionCount }: StatsCardsProps) {
  return (
    <div className="stats-grid">
      <div className="stat-card balance">
        <div className="stat-icon">
          <Wallet size={24} />
        </div>
        <div className="stat-content">
          <p className="stat-label">Total Balance</p>
          <p className="stat-value">${totalBalance.toFixed(2)}</p>
        </div>
      </div>

      <div className="stat-card income">
        <div className="stat-icon">
          <TrendingUp size={24} />
        </div>
        <div className="stat-content">
          <p className="stat-label">Total Income</p>
          <p className="stat-value">${totalIncome.toFixed(2)}</p>
        </div>
      </div>

      <div className="stat-card expense">
        <div className="stat-icon">
          <TrendingDown size={24} />
        </div>
        <div className="stat-content">
          <p className="stat-label">Total Expenses</p>
          <p className="stat-value">${totalExpenses.toFixed(2)}</p>
        </div>
      </div>

      <div className="stat-card transactions">
        <div className="stat-icon">
          <Receipt size={24} />
        </div>
        <div className="stat-content">
          <p className="stat-label">Transactions</p>
          <p className="stat-value">{transactionCount}</p>
        </div>
      </div>
    </div>
  );
}
