import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { bankAccountService, BankAccount } from '../../services/bankAccountService';
import { transactionService, TransactionWithDetails, CategoryExpense } from '../../services/transactionService';
import { Header } from './Header';
import { StatsCards } from './StatsCards';
import { TransactionList } from './TransactionList';
import { CategoryChart } from './CategoryChart';
import { ExpenseGraphs } from './ExpenseGraphs';
import { BankAccountModal } from './BankAccountModal';
import { TransactionModal } from './TransactionModal';
import './Dashboard.css';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>([]);
  const [categoryExpenses, setCategoryExpenses] = useState<CategoryExpense[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showBankModal, setShowBankModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [accounts, txns, categoryExp, balance, expenses, income] = await Promise.all([
        bankAccountService.getAll(),
        transactionService.getAll(),
        transactionService.getCategoryExpenses(),
        bankAccountService.getTotalBalance(),
        transactionService.getTotalExpenses(),
        transactionService.getTotalIncome(),
      ]);

      setBankAccounts(accounts);
      setTransactions(txns);
      setCategoryExpenses(categoryExp);
      setTotalBalance(balance);
      setTotalExpenses(expenses);
      setTotalIncome(income);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBankAccountAdded = () => {
    setShowBankModal(false);
    loadData();
  };

  const handleTransactionAdded = () => {
    setShowTransactionModal(false);
    loadData();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your financial data...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Header user={user} onSignOut={signOut} />

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Financial Overview</h1>
          <div className="dashboard-actions">
            <button className="btn-primary" onClick={() => setShowBankModal(true)}>
              Add Bank Account
            </button>
            <button
              className="btn-secondary"
              onClick={() => setShowTransactionModal(true)}
              disabled={bankAccounts.length === 0}
            >
              Add Transaction
            </button>
          </div>
        </div>

        {bankAccounts.length === 0 ? (
          <div className="empty-state">
            <h2>No Bank Accounts</h2>
            <p>Add your first bank account to start tracking your expenses</p>
            <button className="btn-primary" onClick={() => setShowBankModal(true)}>
              Add Bank Account
            </button>
          </div>
        ) : (
          <>
            <StatsCards
              totalBalance={totalBalance}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              transactionCount={transactions.length}
            />

            <div className="dashboard-grid">
              <div className="grid-section">
                <h2>Expense Analytics</h2>
                <ExpenseGraphs transactions={transactions} />
              </div>

              <div className="grid-section">
                <h2>Expenses by Category</h2>
                <CategoryChart categoryExpenses={categoryExpenses} />
              </div>
            </div>

            <div className="dashboard-section">
              <h2>Recent Transactions</h2>
              <TransactionList
                transactions={transactions}
                onRefresh={loadData}
              />
            </div>
          </>
        )}
      </div>

      {showBankModal && (
        <BankAccountModal
          onClose={() => setShowBankModal(false)}
          onSuccess={handleBankAccountAdded}
        />
      )}

      {showTransactionModal && (
        <TransactionModal
          bankAccounts={bankAccounts}
          onClose={() => setShowTransactionModal(false)}
          onSuccess={handleTransactionAdded}
        />
      )}
    </div>
  );
}
