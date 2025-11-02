import { useState, useEffect } from 'react';
import { TransactionWithDetails } from '../../services/transactionService';

interface ExpenseGraphsProps {
  transactions: TransactionWithDetails[];
}

interface ChartData {
  label: string;
  income: number;
  expense: number;
}

export function ExpenseGraphs({ transactions }: ExpenseGraphsProps) {
  const [view, setView] = useState<'weekly' | 'monthly'>('weekly');
  const [chartData, setChartData] = useState<ChartData[]>([]);

  useEffect(() => {
    if (view === 'weekly') {
      generateWeeklyData();
    } else {
      generateMonthlyData();
    }
  }, [view, transactions]);

  const generateWeeklyData = () => {
    const today = new Date();
    const data: ChartData[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTransactions = transactions.filter((t) => {
        const tDate = new Date(t.transaction_date).toISOString().split('T')[0];
        return tDate === dateStr;
      });

      const income = dayTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expense = dayTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      data.push({
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        income,
        expense,
      });
    }

    setChartData(data);
  };

  const generateMonthlyData = () => {
    const today = new Date();
    const data: ChartData[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthTransactions = transactions.filter((t) => {
        const tDate = new Date(t.transaction_date);
        return tDate >= monthStart && tDate <= monthEnd;
      });

      const income = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expense = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      data.push({
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        income,
        expense,
      });
    }

    setChartData(data);
  };

  const maxValue = Math.max(
    ...chartData.map((d) => Math.max(d.income, d.expense)),
    100
  );

  return (
    <div className="expense-graphs">
      <div className="graph-controls">
        <button
          className={`graph-btn ${view === 'weekly' ? 'active' : ''}`}
          onClick={() => setView('weekly')}
        >
          Weekly
        </button>
        <button
          className={`graph-btn ${view === 'monthly' ? 'active' : ''}`}
          onClick={() => setView('monthly')}
        >
          Monthly
        </button>
      </div>

      <div className="chart-container">
        <div className="chart-bars">
          {chartData.map((data, index) => (
            <div key={index} className="chart-bar-group">
              <div className="chart-bars-wrapper">
                <div
                  className="chart-bar income-bar"
                  style={{ height: `${(data.income / maxValue) * 100}%` }}
                  title={`Income: $${data.income.toFixed(2)}`}
                >
                  {data.income > 0 && (
                    <span className="bar-value">${data.income.toFixed(0)}</span>
                  )}
                </div>
                <div
                  className="chart-bar expense-bar"
                  style={{ height: `${(data.expense / maxValue) * 100}%` }}
                  title={`Expense: $${data.expense.toFixed(2)}`}
                >
                  {data.expense > 0 && (
                    <span className="bar-value">${data.expense.toFixed(0)}</span>
                  )}
                </div>
              </div>
              <div className="chart-label">{data.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color income"></div>
          <span>Income</span>
        </div>
        <div className="legend-item">
          <div className="legend-color expense"></div>
          <span>Expense</span>
        </div>
      </div>
    </div>
  );
}
