// src/components/ResultsDisplay.tsx 
import { AnalysisResult } from '../App';
import BasicAnalysisDisplay from './BasicAnalysisDisplay';
import AnalysisDisplay from './AnalysisDisplay';
import PatternDisplay from './PatternDisplay';
import TextResponseDisplay from './TextResponseDisplay';
import ExportButton from './ExportButton';

interface ResultsDisplayProps {
  results: AnalysisResult[];
  onClear: () => void;
}

const styles = {
  container: {
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1.5rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid #e2e8f0',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    margin: 0,
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#e53e3e',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  resultItem: {
    marginBottom: '1.5rem',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: '#f7fafc',
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  resultType: {
    fontWeight: 'bold',
    color: '#3182ce',
  },
  resultTime: {
    fontSize: '0.8rem',
    color: '#666',
  },
  resultContent: {
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '4px',
    border: '1px solid #e2e8f0',
    overflowX: 'auto' as const,
    maxHeight: '300px',
    overflowY: 'auto' as const,
  },
  emptyState: {
    textAlign: 'center' as const,
    color: '#666',
    fontStyle: 'italic',
  },
};

function ResultsDisplay({ results, onClear }: ResultsDisplayProps) {
  const getResultTitle = (type: string) => {
    const titles: { [key: string]: string } = {
      'analysis': 'Code Analysis',
      'advanced-analysis': 'Advanced Analysis',
      'pattern-detection': 'Pattern Detection',
      'docs': 'Documentation Generated',
      'tests': 'Test Code Generated',
      'refactor': 'Refactored Code',
      'explain': 'Code Explanation',
    };
    return titles[type] || type;
  };

  const getDisplayLanguage = (type: string) => {
    const languages: { [key: string]: string } = {
      'docs': 'python',
      'tests': 'python',
      'refactor': 'python',
      'explain': 'text',
      'analysis': 'json',
      'advanced-analysis': 'json',
      'pattern-detection': 'json',
    };
    return languages[type] || 'text';
  };

  if (results.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Results</h3>
        </div>
        <div style={styles.emptyState}>
          No results yet. Run an analysis to see results here.
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Results ({results.length})</h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <ExportButton
            data={results}
            filename="code-analysis-report"
            type="json"
            disabled={results.length === 0}
          />
          <ExportButton
            data={results}
            filename="code-analysis-report"
            type="markdown"
            disabled={results.length === 0}
          />
          <button style={styles.clearButton} onClick={onClear}>
            Clear All
          </button>
        </div>
      </div>

      {results.map((result, index) => (
        <div key={index} style={styles.resultItem}>
          <div style={styles.resultHeader}>
            <span style={styles.resultType}>{getResultTitle(result.type)}</span>
            <span style={styles.resultTime}>
              {result.timestamp.toLocaleTimeString()}
            </span>
          </div>

          {result.type === 'analysis' ? (
            <BasicAnalysisDisplay result={result.data} />
          ) : result.type === 'advanced-analysis' ? (
            <AnalysisDisplay result={result.data} />
          ) : result.type === 'pattern-detection' ? (
            <PatternDisplay result={result.data} />
          ) : (
            <TextResponseDisplay
              data={result.data}
              title={getResultTitle(result.type)}
              language={getDisplayLanguage(result.type)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default ResultsDisplay;
