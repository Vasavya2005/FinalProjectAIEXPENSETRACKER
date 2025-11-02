import { supabase } from '../lib/supabase';

export interface Transaction {
  id: string;
  user_id: string;
  bank_account_id: string;
  category_id: string;
  amount: number;
  type: 'income' | 'expense';
  description: string;
  transaction_date: string;
  created_at: string;
}

export interface TransactionWithDetails extends Transaction {
  categories: {
    name: string;
    color: string;
    icon: string;
  };
  bank_accounts: {
    account_name: string;
    bank_name: string;
  };
}

export interface CategoryExpense {
  category_id: string;
  category_name: string;
  color: string;
  icon: string;
  total: number;
}

export const transactionService = {
  async getAll(): Promise<TransactionWithDetails[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        categories (name, color, icon),
        bank_accounts (account_name, bank_name)
      `)
      .order('transaction_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getByDateRange(startDate: string, endDate: string): Promise<TransactionWithDetails[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        categories (name, color, icon),
        bank_accounts (account_name, bank_name)
      `)
      .gte('transaction_date', startDate)
      .lte('transaction_date', endDate)
      .order('transaction_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async create(transactionData: Omit<Transaction, 'id' | 'user_id' | 'created_at'>): Promise<Transaction> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        ...transactionData,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    await this.updateBankAccountBalance(transactionData.bank_account_id);

    return data;
  },

  async update(id: string, updates: Partial<Transaction>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (data.bank_account_id) {
      await this.updateBankAccountBalance(data.bank_account_id);
    }

    return data;
  },

  async delete(id: string): Promise<void> {
    const transaction = await supabase
      .from('transactions')
      .select('bank_account_id')
      .eq('id', id)
      .single();

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) throw error;

    if (transaction.data?.bank_account_id) {
      await this.updateBankAccountBalance(transaction.data.bank_account_id);
    }
  },

  async updateBankAccountBalance(bankAccountId: string): Promise<void> {
    const { data: transactions } = await supabase
      .from('transactions')
      .select('amount, type')
      .eq('bank_account_id', bankAccountId);

    if (!transactions) return;

    const balance = transactions.reduce((sum, t) => {
      return t.type === 'income' ? sum + Number(t.amount) : sum - Number(t.amount);
    }, 0);

    await supabase
      .from('bank_accounts')
      .update({ balance })
      .eq('id', bankAccountId);
  },

  async getCategoryExpenses(): Promise<CategoryExpense[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        category_id,
        amount,
        type,
        categories (name, color, icon)
      `)
      .eq('type', 'expense');

    if (error) throw error;

    const categoryMap = new Map<string, CategoryExpense>();

    data?.forEach((transaction: any) => {
      const categoryId = transaction.category_id;
      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          category_id: categoryId,
          category_name: transaction.categories.name,
          color: transaction.categories.color,
          icon: transaction.categories.icon,
          total: 0,
        });
      }
      const category = categoryMap.get(categoryId)!;
      category.total += Number(transaction.amount);
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.total - a.total);
  },

  async getTotalExpenses(): Promise<number> {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'expense');

    if (error) throw error;

    return data?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  },

  async getTotalIncome(): Promise<number> {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'income');

    if (error) throw error;

    return data?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  },
};
