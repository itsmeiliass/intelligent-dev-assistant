// src/components/AIProgressIndicator.tsx
import React, { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface AIProgressIndicatorProps {
  isProcessing: boolean;
  estimatedTime?: number;
  currentStep?: string;
}

const AIProgressIndicator: React.FC<AIProgressIndicatorProps> = ({
  isProcessing,
  estimatedTime = 15,
  currentStep = 'Analyzing code patterns'
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isProcessing) {
      setProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => Math.min(prev + 100 / (estimatedTime * 2), 100));
    }, 500);

    return () => clearInterval(interval);
  }, [isProcessing, estimatedTime]);

  if (!isProcessing) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '12px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
      zIndex: 1000,
      minWidth: '300px',
      textAlign: 'center'
    }}>
      <LoadingSpinner size="large" />
      <div style={{ margin: '1.5rem 0' }}>
        <div style={{
          width: '100%',
          backgroundColor: '#e2e8f0',
          borderRadius: '8px',
          height: '8px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress}%`,
            backgroundColor: '#3182ce',
            height: '100%',
            transition: 'width 0.3s ease',
            borderRadius: '8px'
          }} />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '0.5rem',
          fontSize: '0.8rem',
          color: '#666'
        }}>
          <span>{Math.round(progress)}%</span>
          <span>~{Math.max(0, estimatedTime - Math.floor(progress / 100 * estimatedTime))}s</span>
        </div>
      </div>
      <p style={{ 
        margin: '0.5rem 0 0 0',
        color: '#4a5568',
        fontSize: '0.9rem'
      }}>
        {currentStep}...
      </p>
    </div>
  );
};

export default AIProgressIndicator;