// src/components/HistoryToggle.tsx
import React from 'react';

interface HistoryToggleProps {
  onToggle: () => void;
  isActive?: boolean;
}

const HistoryToggle: React.FC<HistoryToggleProps> = ({ onToggle, isActive = false }) => {
  return (
    <button
      onClick={onToggle}
      style={{
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        backgroundColor: isActive ? 'var(--accent-color)' : 'transparent',
        color: isActive ? 'white' : 'var(--text-primary)',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
      title="Toggle history panel"
    >
      📚 {isActive ? 'Close History' : 'History'}
    </button>
  );
};

export default HistoryToggle;