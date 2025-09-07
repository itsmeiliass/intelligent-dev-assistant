// src/components/FeatureButtons.tsx
interface FeatureButtonsProps {
  code: string;
  onResult: (type: string, data: any) => void;
  onError: (error: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem'
  },
  button: {
    padding: '1rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '0.5rem'
  },
  disabledButton: {
    opacity: 0.6,
    cursor: 'not-allowed'
  }
};

const features = [
  { id: 'analyze', label: 'Analyze', emoji: '🔍', endpoint: '/api/analysis/analyze-python', method: 'POST' },
  { id: 'advanced', label: 'Advanced Analysis', emoji: '🚀', endpoint: '/api/advanced/advanced-analysis', method: 'POST' },
  { id: 'patterns', label: 'Detect Patterns', emoji: '🎯', endpoint: '/api/advanced/pattern-detection', method: 'POST' },
  { id: 'docs', label: 'Generate Docs', emoji: '📝', endpoint: '/api/docs/generate-function-doc', method: 'POST' },
  { id: 'tests', label: 'Generate Tests', emoji: '🧪', endpoint: '/api/tests/generate-test', method: 'POST' },
  { id: 'refactor', label: 'Refactor', emoji: '🔧', endpoint: '/api/refactor/refactor', method: 'POST' },
  { id: 'explain', label: 'Explain', emoji: '💡', endpoint: '/api/refactor/explain', method: 'POST' }
];

// ✅ Improved result type detection
const getResultType = (endpoint: string, data: any) => {
  if (endpoint.includes('advanced-analysis')) return 'advanced-analysis';
  if (endpoint.includes('pattern-detection')) return 'pattern-detection';
  if (endpoint.includes('analyze-python')) return 'analysis';
  if (endpoint.includes('generate-function-doc')) return 'docs';
  if (endpoint.includes('generate-test')) return 'tests';
  if (endpoint.includes('/refactor/')) return endpoint.includes('explain') ? 'explain' : 'refactor';

  // fallback: extract segment
  return endpoint.split('/')[2];
};

function FeatureButtons({ code, onResult, onError, isLoading, setIsLoading }: FeatureButtonsProps) {
  const callApi = async (endpoint: string, data: any) => {
    if (!code.trim()) {
      onError('Please provide some code first');
      return;
    }

    setIsLoading(true);
    onError(null);

    try {
      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      const type = getResultType(endpoint, result);
      onResult(type, result);
    } catch (error) {
      onError(`Failed to process: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getRequestData = (featureId: string) => {
    const baseData = { code, language: 'python' };
    
    switch (featureId) {
      case 'docs':
      case 'tests':
        // Extract function name for documentation and tests
        const functionMatch = code.match(/def\s+(\w+)\s*\(/);
        const functionName = functionMatch ? functionMatch[1] : 'unknown_function';
        return { ...baseData, function_code: code, function_name: functionName };
      
      default:
        return baseData;
    }
  };

  return (
    <div style={styles.container}>
      {features.map((feature) => (
        <button
          key={feature.id}
          style={{
            ...styles.button,
            ...(isLoading && styles.disabledButton),
            backgroundColor: isLoading ? '#ccc' : '#3182ce',
            color: 'white'
          }}
          onClick={() => callApi(feature.endpoint, getRequestData(feature.id))}
          disabled={isLoading}
        >
          <span style={{ fontSize: '1.5rem' }}>{feature.emoji}</span>
          {feature.label}
        </button>
      ))}
    </div>
  );
}

export default FeatureButtons;
