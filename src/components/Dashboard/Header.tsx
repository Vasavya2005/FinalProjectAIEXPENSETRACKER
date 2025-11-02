import { User } from '@supabase/supabase-js';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  onSignOut: () => void;
}

export function Header({ user, onSignOut }: HeaderProps) {
  return (
    <header className="dashboard-header-bar">
      <div className="header-content">
        <h1 className="header-logo">AI Expense Tracker</h1>
        <div className="header-actions">
          <span className="user-email">{user?.email}</span>
          <button className="btn-logout" onClick={onSignOut}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
