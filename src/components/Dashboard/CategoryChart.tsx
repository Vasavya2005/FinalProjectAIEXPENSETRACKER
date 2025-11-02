import { CategoryExpense } from '../../services/transactionService';

interface CategoryChartProps {
  categoryExpenses: CategoryExpense[];
}

export function CategoryChart({ categoryExpenses }: CategoryChartProps) {
  if (categoryExpenses.length === 0) {
    return (
      <div className="empty-chart">
        <p>No expense data available</p>
      </div>
    );
  }

  const totalExpense = categoryExpenses.reduce((sum, cat) => sum + cat.total, 0);

  return (
    <div className="category-chart">
      {categoryExpenses.map((category) => {
        const percentage = (category.total / totalExpense) * 100;
        return (
          <div key={category.category_id} className="category-item">
            <div className="category-info">
              <div
                className="category-color"
                style={{ backgroundColor: category.color }}
              ></div>
              <span className="category-name">{category.category_name}</span>
            </div>
            <div className="category-bar-container">
              <div
                className="category-bar"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: category.color,
                }}
              ></div>
            </div>
            <div className="category-amount">
              <span className="category-percentage">{percentage.toFixed(1)}%</span>
              <span className="category-value">${category.total.toFixed(2)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
