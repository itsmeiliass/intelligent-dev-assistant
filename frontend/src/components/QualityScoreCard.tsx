import './Analysis.css';

// src/components/QualityScoreCard.tsx
interface QualityScoreCardProps {
  score: number;
  onExplain?: (title: string, content: string) => void;
}

// Example documentation data (you can import this instead if it's defined elsewhere)
const documentationData = {
  quality_score: {
    content: 'The quality score reflects how maintainable, readable, and efficient your code is.'
  }
};

function QualityScoreCard({ score, onExplain }: QualityScoreCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#38a169';
    if (score >= 60) return '#d69e2e';
    if (score >= 40) return '#ed8936';
    return '#e53e3e';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 80) return 'Excellent quality! 🎉';
    if (score >= 60) return 'Good quality 👍';
    if (score >= 40) return 'Needs improvement ⚠️';
    return 'Requires refactoring 🚨';
  };

  const handleClick = () => {
    onExplain?.('Quality Score', documentationData.quality_score.content);
  };

  // ✅ Fix: round score to avoid decimals
  const displayScore = Math.round(score); // or: score.toFixed(1) for 1 decimal

  return (
    <div
      onClick={handleClick}
      style={{
        padding: '2rem',
        backgroundColor: '#f7fafc',
        borderRadius: '12px',
        textAlign: 'center',
        border: `3px solid ${getScoreColor(displayScore)}`,
        cursor: 'pointer'
      }}
    >
      <div
        style={{
          fontSize: '3rem',
          fontWeight: 'bold',
          color: getScoreColor(displayScore)
        }}
      >
        {displayScore}/100
      </div>
      <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>
        {getScoreMessage(displayScore)}
      </div>
    </div>
  );
}

export default QualityScoreCard;
