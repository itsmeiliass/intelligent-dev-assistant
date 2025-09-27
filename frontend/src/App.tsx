// src/App.tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import CodeInput from './components/CodeInput';
import FeatureButtons from './components/FeatureButtons';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import AuthCallback from './components/AuthCallback';
import HistoryPanel from './components/HistoryPanel';

export interface AnalysisResult {
  type: string;
  data: any;
  timestamp: Date;
}

export interface HistoryItem {
  id: number;
  analysis_type: string;
  code_snippet: string;
  result_summary: string;
  full_result: any;
  created_at: string;
}

const styles = (theme: 'light' | 'dark') => ({
  container: {
    padding: 0,
    margin: '0 auto',
    fontFamily: "'Inter', 'Segoe UI', 'Roboto', sans-serif",
    minHeight: '100vh',
    background: theme === 'light'
      ? 'linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%)'
      : 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)',
    color: theme === 'light' ? '#1a202c' : '#edf2f7',
    transition: 'all 0.3s ease',
  },
  main: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2.5rem',
    marginTop: '2rem',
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
  },
});

function AppContent() {
  const [code, setCode] = useState<string>('');
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  const { user, token, login, logout } = useAuth();
  const { theme } = useTheme();

  // Add a new analysis result and save to history if logged in
  const addResult = async (type: string, data: any) => {
    const timestamp = new Date();
    setResults(prev => [...prev, { type, data, timestamp }]);

    if (user && token) {
      try {
        const response = await fetch('http://localhost:8000/api/history/save', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            analysis_type: type,
            code_snippet: code,
            result: data
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Failed to save to history:', errorData);
        } else {
          const result = await response.json();
          console.log('Saved to history:', result);
        }
      } catch (error) {
        console.error('Failed to save to history:', error);
      }
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  const toggleHistory = () => setShowHistory(prev => !prev);

  // Load a history item into the editor and results
  const handleLoadHistoryItem = (item: HistoryItem) => {
    setCode(item.code_snippet);
    setResults([{
      type: item.analysis_type,
      data: item.full_result,
      timestamp: new Date(item.created_at)
    }]);

    // Scroll to results section
    setTimeout(() => {
      const resultsElement = document.getElementById('results-section');
      if (resultsElement) {
        resultsElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  if (window.location.pathname === '/auth/callback') return <AuthCallback />;

  if (showLanding) {
    return (
      <div style={styles(theme).container}>
        <LandingPage onEnterApp={() => setShowLanding(false)} />
      </div>
    );
  }

  return (
    <div style={styles(theme).container}>
      <Header 
        showHomeButton
        onHomeClick={() => setShowLanding(true)}
        user={user}
        onLogin={login}
        onLogout={logout}
        onShowHistory={toggleHistory}
      />

      {/* History Panel */}
      {user && showHistory && (
        <HistoryPanel 
          isOpen={showHistory}
          onClose={() => setShowHistory(false)}
          onLoadHistoryItem={handleLoadHistoryItem}
        />
      )}

      {/* Error Display */}
      {error && (
        <div style={styles(theme).errorBox}>
          <span style={{ fontSize: '1.2rem' }}>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Guest Notice */}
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

      {/* Main Content */}
      <div style={styles(theme).main}>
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

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
