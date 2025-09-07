import './Analysis.css';

// src/components/MetricsDashboard.tsx
interface MetricsDashboardProps {
  metrics: any;
  lizardMetrics: any;
  onExplain?: (title: string, content: string) => void;
}

// Example documentation data (replace or import from a docs file)
const documentationData: Record<string, { title: string; content: string }> = {
  maintainability_index: {
    title: "Maintainability Index",
    content: "A measure of how easy it is to maintain the code. Higher values indicate better maintainability."
  },
  cyclomatic_complexity: {
    title: "Cyclomatic Complexity",
    content: "Represents the number of independent paths through the code. Lower values are generally better."
  },
  raw_lines: {
    title: "Lines of Code",
    content: "The total number of lines in the file or project, including code, comments, and whitespace."
  },
  function_count: {
    title: "Functions Count",
    content: "The number of functions or methods detected in the code."
  },
  comments: {
    title: "Comments",
    content: "The number of comment lines found in the code. Balanced commenting helps readability."
  }
};

function MetricsDashboard({ metrics, lizardMetrics, onExplain }: MetricsDashboardProps) {
  const stats = [
    { 
      label: 'Maintainability', 
      value: metrics?.maintainability_index, 
      unit: '/100',
      docKey: 'maintainability_index'
    },
    { 
      label: 'Complexity', 
      value: metrics?.cyclomatic_complexity?.average, 
      unit: ' avg',
      docKey: 'cyclomatic_complexity'
    },
    { 
      label: 'Lines', 
      value: metrics?.raw_metrics?.lines, 
      unit: '',
      docKey: 'raw_lines'
    },
    { 
      label: 'Functions', 
      value: lizardMetrics?.function_count, 
      unit: '',
      docKey: 'function_count'
    },
    { 
      label: 'Comments', 
      value: metrics?.raw_metrics?.comments, 
      unit: '',
      docKey: 'comments'
    }
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      gap: '1rem',
      padding: '1.5rem',
      backgroundColor: 'white',
      borderRadius: '8px',
      border: '1px solid #e2e8f0'
    }}>
      {stats.map((stat, index) => (
        <div 
          key={index} 
          style={{ textAlign: 'center', cursor: 'pointer' }}
          onClick={() => {
            const doc = documentationData[stat.docKey];
            if (doc) {
              onExplain?.(doc.title, doc.content);
            }
          }}
        >
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3182ce' }}>
            {Math.round(stat.value) || 0}{stat.unit}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export default MetricsDashboard;
