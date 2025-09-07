// src/components/RecommendationsPanel.tsx
interface RecommendationsPanelProps {
  recommendations: string[];
}

function RecommendationsPanel({ recommendations }: RecommendationsPanelProps) {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div style={{
      backgroundColor: '#fffaf0',
      borderRadius: '8px',
      border: '1px solid #ed8936',
      padding: '1.5rem'
    }}>
      <h3 style={{ margin: '0 0 1rem 0', color: '#744210' }}>💡 Recommendations</h3>
      {recommendations.map((rec: string, index: number) => (
        <div key={index} style={{
          padding: '0.75rem',
          backgroundColor: '#fffaf0',
          borderLeft: '4px solid #ed8936',
          marginBottom: '0.5rem',
          borderRadius: '4px'
        }}>
          {rec}
        </div>
      ))}
    </div>
  );
}

export default RecommendationsPanel;