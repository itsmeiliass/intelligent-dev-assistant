// src/App.tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import CodeInput from './components/CodeInput';
import FeatureButtons from './components/FeatureButtons';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import AuthCallback from './components/AuthCallback';

// Enhanced styles for the main app
const styles = {
  container: {
    padding: '0',
    margin: '0 auto',
    fontFamily: "'Inter', 'Segoe UI', 'Roboto', sans-serif",
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%)',
  },
  main: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2.5rem',
    marginTop: '2rem'
  },
  errorBox: {
    color: '#721c24',
    backgroundColor: '#f8d7da',
    padding: '1rem 1.5rem',
    borderRadius: '12px',
    margin: '1rem 0',
    border: '1px solid #f5c6cb',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
  }
};

export interface AnalysisResult {
  type: string;
  data: any;
  timestamp: Date;
}

// Create a separate component that uses the auth hook
function AppContent() {
  const [code, setCode] = useState<string>('');
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const { user, login, logout } = useAuth();

  const addResult = (type: string, data: any) => {
    setResults(prev => [...prev, { type, data, timestamp: new Date() }]);
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  // Handle auth callback route
  if (window.location.pathname === '/auth/callback') {
    return <AuthCallback />;
  }

  if (showLanding) {
    return (
      <div style={styles.container}>
        <LandingPage onEnterApp={() => setShowLanding(false)} />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <Header 
        showHomeButton={true} 
        onHomeClick={() => setShowLanding(true)}
        user={user}
        onLogin={login}
        onLogout={logout}
      />

      {error && (
        <div style={styles.errorBox}>
          <span style={{fontSize: '1.2rem'}}>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Show guest message if not logged in */}
      {!user && (
        <div style={{
          backgroundColor: '#ebf8ff',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #90cdf4',
          margin: '1rem 2rem',
          textAlign: 'center'
        }}>
          <strong>Guest Mode:</strong> You're using the app without an account. 
          <button
            onClick={login}
            style={{
              background: 'none',
              border: 'none',
              color: '#3182ce',
              cursor: 'pointer',
              textDecoration: 'underline',
              marginLeft: '0.5rem'
            }}
          >
            Sign in
          </button> to save your history and access more features.
        </div>
      )}

      <div style={styles.main}>
        <CodeInput 
          code={code}
          onCodeChange={setCode}
          onError={setError}
          isLoading={isLoading}
        />
        
        <FeatureButtons 
          code={code}
          onResult={addResult}
          onError={setError}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
        />
        
        <ResultsDisplay 
          results={results}
          onClear={clearResults}
        />
      </div>

      <Footer />
    </div>
  );
}

// Main App component with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
