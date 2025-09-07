// src/components/PatternDisplay.tsx
interface PatternDisplayProps {
  result: any;
}

function PatternDisplay({ result }: PatternDisplayProps) {
  const patterns = result.patterns?.patterns || [];
  const antiPatterns = result.patterns?.anti_patterns || [];
  const score = result.patterns?.pattern_score || 0;
  const recommendations = result.patterns?.recommendations || [];

  // Friendly names mapping
  const patternNames: { [key: string]: string } = {
    'factory_pattern': 'Factory Pattern 🏭',
    'singleton_pattern': 'Singleton Pattern 🔒', 
    'strategy_pattern': 'Strategy Pattern 🎯',
    'observer_pattern': 'Observer Pattern 👀',
    'decorator_pattern': 'Decorator Pattern 🎨'
  };

  const antiPatternNames: { [key: string]: string } = {
    'god_object': 'God Object ⚠️',
    'spaghetti_code': 'Spaghetti Code 🍝',
    'magic_numbers': 'Magic Numbers 🔢',
    'duplicate_code': 'Duplicate Code ♻️',
    'long_method': 'Long Method 📏'
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#38a169'; // green
    if (score >= 50) return '#d69e2e'; // yellow
    return '#e53e3e'; // red
  };

  const getScoreMessage = (score: number) => {
    if (score >= 70) return 'Good design patterns';
    if (score >= 50) return 'Mixed patterns';
    return 'Needs improvement';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Score Card */}
      <div style={{
        padding: '1.5rem',
        backgroundColor: '#f7fafc',
        borderRadius: '12px',
        textAlign: 'center',
        border: `3px solid ${getScoreColor(score)}`
      }}>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: getScoreColor(score) }}>
          {score}/100
        </div>
        <div style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>
          {getScoreMessage(score)}
        </div>
        <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
          Design Pattern Quality Score
        </div>
      </div>

      {/* Patterns & Anti-patterns Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1.5rem'
      }}>
        
        {/* Good Patterns */}
        <div style={{
          backgroundColor: '#f0fff4',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #9ae6b4'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#22543d' }}>
            ✅ Good Patterns Found
          </h3>
          {patterns.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {patterns.map((pattern: string, index: number) => (
                <div key={index} style={{
                  padding: '0.75rem',
                  backgroundColor: '#c6f6d5',
                  borderRadius: '6px',
                  color: '#22543d',
                  fontWeight: '500'
                }}>
                  {patternNames[pattern] || pattern}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#666', fontStyle: 'italic' }}>
              No design patterns detected
            </div>
          )}
        </div>

        {/* Anti-patterns */}
        <div style={{
          backgroundColor: '#fff5f5',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #feb2b2'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#742a2a' }}>
            ⚠️ Anti-patterns Found
          </h3>
          {antiPatterns.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {antiPatterns.map((antiPattern: string, index: number) => (
                <div key={index} style={{
                  padding: '0.75rem',
                  backgroundColor: '#fed7d7',
                  borderRadius: '6px',
                  color: '#742a2a',
                  fontWeight: '500'
                }}>
                  {antiPatternNames[antiPattern] || antiPattern}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#666', fontStyle: 'italic' }}>
              No anti-patterns detected
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div style={{
          backgroundColor: '#fffaf0',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #faf089'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#744210' }}>
            💡 Recommendations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recommendations.map((rec: string, index: number) => (
              <div key={index} style={{
                padding: '1rem',
                backgroundColor: '#fefcbf',
                borderRadius: '6px',
                borderLeft: '4px solid #d69e2e'
              }}>
                <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                  Suggestion {index + 1}:
                </div>
                {rec}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Score Explanation */}
      <div style={{
        backgroundColor: '#ebf8ff',
        padding: '1rem',
        borderRadius: '8px',
        border: '1px solid #90cdf4'
      }}>
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#2c5282' }}>📊 Score Explanation</h4>
        <div style={{ fontSize: '0.9rem', color: '#2c5282' }}>
          <strong>70-100:</strong> Good design patterns 🎉<br/>
          <strong>50-69:</strong> Mixed patterns ⚠️<br/>
          <strong>0-49:</strong> Needs improvement 🚨<br/>
          <em>+5 points per good pattern, -10 points per anti-pattern</em>
        </div>
      </div>

    </div>
  );
}

export default PatternDisplay;