// src/components/FunctionBreakdown.tsx
import './Analysis.css';
interface FunctionBreakdownProps {
  functions: any[];
}

function FunctionBreakdown({ functions }: FunctionBreakdownProps) {
  if (!functions || functions.length === 0) return null;

  const getComplexityLevel = (complexity: number) => {
    if (complexity <= 5) return { level: 'Low', className: 'complexity-low' };
    if (complexity <= 10) return { level: 'Medium', className: 'complexity-medium' };
    return { level: 'High', className: 'complexity-high' };
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      padding: '1.5rem'
    }}>
      <h3 style={{ margin: '0 0 1rem 0', color: '#2d3748' }}>📋 Functions Analysis</h3>
      {functions.map((func: any, index: number) => {
        const complexityInfo = getComplexityLevel(func.complexity);
        return (
          <div key={index} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem',
            borderBottom: '1px solid #e2e8f0'
          }}>
            <span style={{ fontFamily: 'monospace' }}>{func.name}()</span>
            <span style={{
              padding: '0.25rem 0.5rem',
              borderRadius: '12px',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              backgroundColor: complexityInfo.className === 'complexity-low' ? '#c6f6d5' : 
                             complexityInfo.className === 'complexity-medium' ? '#fefcbf' : '#fed7d7',
              color: complexityInfo.className === 'complexity-low' ? '#22543d' : 
                    complexityInfo.className === 'complexity-medium' ? '#744210' : '#742a2a'
            }}>
              Complexity: {func.complexity} ({complexityInfo.level})
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default FunctionBreakdown;