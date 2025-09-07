// src/components/AdvancedMetrics.tsx
import { useState } from 'react';

interface AdvancedMetricsProps {
  analysis: any;
}

function AdvancedMetrics({ analysis }: AdvancedMetricsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!analysis) return null;

  return (
    <div style={{
      backgroundColor: '#f7fafc',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      padding: '1rem'
    }}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '1rem',
          fontWeight: 'bold',
          color: '#3182ce',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}
      >
        {isExpanded ? '▼' : '▶'} Advanced Metrics
      </button>

      {isExpanded && (
        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
          <pre style={{ fontSize: '0.8rem', overflow: 'auto' }}>
            {JSON.stringify(analysis, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default AdvancedMetrics;