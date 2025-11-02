import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { SignIn } from './components/Auth/SignIn';
import { SignUp } from './components/Auth/SignUp';
import { Dashboard } from './components/Dashboard/Dashboard';

function App() {
  const { user, loading } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!user) {
    return isSignUp ? (
      <SignUp onToggle={() => setIsSignUp(false)} />
    ) : (
      <SignIn onToggle={() => setIsSignUp(true)} />
    );
  }

  return <Dashboard />;
}

export default App;
