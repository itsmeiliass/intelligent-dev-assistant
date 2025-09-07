// src/App.tsx
import { useState } from 'react';
import CodeInput from './components/CodeInput';
import FeatureButtons from './components/FeatureButtons';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';
import Footer from './components/Footer';

// Simple inline styles
const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1000px',
    margin: '0 auto',
    fontFamily: 'Arial, sans-serif',
    minHeight: '100vh'
  },
  main: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2rem',
    marginTop: '2rem'
  }
};

export interface AnalysisResult {
  type: string;
  data: any;
  timestamp: Date;
}

function App() {
  const [code, setCode] = useState<string>('');
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addResult = (type: string, data: any) => {
    setResults(prev => [...prev, { type, data, timestamp: new Date() }]);
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return (
    <div style={styles.container}>
      <Header />
      
      {error && (
        <div style={{
          color: 'red',
          backgroundColor: '#ffe6e6',
          padding: '1rem',
          borderRadius: '4px',
          margin: '1rem 0',
          border: '1px solid red'
        }}>
          ⚠️ {error}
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

export default App;