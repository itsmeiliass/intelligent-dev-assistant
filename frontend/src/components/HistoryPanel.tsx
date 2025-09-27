// src/components/HistoryPanel.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface HistoryItem {
  id: number;
  analysis_type: string;
  code_snippet: string;
  result_summary: string;
  full_result: any;
  created_at: string;
}

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadHistoryItem?: (item: HistoryItem) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, onLoadHistoryItem }) => {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');

  useEffect(() => {
    if (user && isOpen) {
      fetchHistory();
    }
  }, [user, isOpen]);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:8000/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch history');
      }
      
      const data = await response.json();
      setHistory(data.history || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all history? This cannot be undone.')) {
      return;
    }
    
    try {
      await fetch('http://localhost:8000/api/history', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setHistory([]);
      setSelectedItem(null);
      setViewMode('list');
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  const filterHistory = (items: HistoryItem[]) => {
    if (selectedType === 'all') return items;
    return items.filter(item => item.analysis_type === selectedType);
  };

  const getAnalysisTypes = () => {
    const types = new Set(history.map(item => item.analysis_type));
    return Array.from(types).sort();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const truncateCode = (code: string, maxLength: number = 80) => {
    if (code.length <= maxLength) return code;
    return code.substring(0, maxLength) + '...';
  };

  const getResultPreview = (item: HistoryItem) => {
    switch (item.analysis_type) {
      case 'docs':
        return item.full_result?.docstring 
          ? truncateCode(item.full_result.docstring, 100)
          : 'Documentation generated';
      case 'tests':
        const testCount = item.full_result?.test_cases?.length || 0;
        return `${testCount} test case${testCount !== 1 ? 's' : ''} generated`;
      case 'analysis':
        return item.full_result?.summary 
          ? truncateCode(item.full_result.summary, 100)
          : 'Analysis completed';
      case 'refactor':
        return item.full_result?.refactored_code 
          ? 'Refactored code available'
          : 'Refactoring completed';
      case 'explain':
        return item.full_result?.explanation 
          ? truncateCode(item.full_result.explanation, 100)
          : 'Explanation generated';
      default:
        return item.result_summary || 'Analysis completed';
    }
  };

  const handleItemClick = (item: HistoryItem) => {
    setSelectedItem(item);
    setViewMode('detail');
  };

  const handleLoadItem = () => {
    if (selectedItem && onLoadHistoryItem) {
      onLoadHistoryItem(selectedItem);
      onClose();
    }
  };

  const handleBackToList = () => {
    setSelectedItem(null);
    setViewMode('list');
  };

  if (!user) return null;

  const panelStyle = {
    position: 'fixed' as const,
    right: isOpen ? '0' : '-500px',
    top: '0',
    width: '500px',
    height: '100vh',
    backgroundColor: theme === 'light' ? '#ffffff' : '#2d3748',
    borderLeft: `1px solid ${theme === 'light' ? '#e2e8f0' : '#4a5568'}`,
    transition: 'right 0.3s ease',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column' as const,
    color: theme === 'light' ? '#1a202c' : '#edf2f7',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.15)'
  };

  const headerStyle = {
    padding: '1.2rem',
    borderBottom: `1px solid ${theme === 'light' ? '#e2e8f0' : '#4a5568'}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme === 'light' ? '#f7fafc' : '#2d3748'
  };

  const filterStyle = {
    padding: '1rem',
    borderBottom: `1px solid ${theme === 'light' ? '#e2e8f0' : '#4a5568'}`,
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    backgroundColor: theme === 'light' ? '#f7fafc' : '#2d3748'
  };

  const itemStyle = {
    padding: '1.2rem',
    marginBottom: '0.75rem',
    backgroundColor: theme === 'light' ? '#ffffff' : '#4a5568',
    border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#718096'}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: theme === 'light' ? '#f7fafc' : '#4a5568',
      borderColor: theme === 'light' ? '#cbd5e0' : '#63b3ed',
      transform: 'translateY(-1px)'
    }
  };

  const detailStyle = {
    padding: '1.5rem',
    overflow: 'auto' as const
  };

  return (
    <div style={panelStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {viewMode === 'detail' ? (
            <>
              <button
                onClick={handleBackToList}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: theme === 'light' ? '#4a5568' : '#edf2f7'
                }}
              >
                ←
              </button>
              <span>History Details</span>
            </>
          ) : (
            <>
              <span>📚</span>
              <span>Analysis History</span>
            </>
          )}
        </h3>
        <div>
          {viewMode === 'list' && (
            <button
              onClick={clearHistory}
              style={{
                padding: '0.5rem 1rem',
                marginRight: '0.5rem',
                fontSize: '0.8rem',
                backgroundColor: theme === 'light' ? '#fed7d7' : '#c53030',
                color: theme === 'light' ? '#9b2c2c' : '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Clear All
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              padding: '0.25rem 0.5rem',
              fontSize: '1.5rem',
              backgroundColor: 'transparent',
              border: 'none',
              color: theme === 'light' ? '#4a5568' : '#edf2f7',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      {viewMode === 'list' && history.length > 0 && (
        <div style={filterStyle}>
          <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Filter:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={{
              padding: '0.4rem',
              borderRadius: '4px',
              border: `1px solid ${theme === 'light' ? '#cbd5e0' : '#4a5568'}`,
              backgroundColor: theme === 'light' ? '#ffffff' : '#2d3748',
              color: theme === 'light' ? '#1a202c' : '#edf2f7'
            }}
          >
            <option value="all">All Types</option>
            {getAnalysisTypes().map(type => (
              <option key={type} value={type}>
                {getAnalysisTypeLabel(type)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>⏳</div>
            <div>Loading history...</div>
          </div>
        ) : viewMode === 'detail' && selectedItem ? (
          <div style={detailStyle}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <div>
                <div style={{ 
                  fontSize: '0.9rem', 
                  color: theme === 'light' ? '#718096' : '#a0aec0',
                  marginBottom: '0.25rem'
                }}>
                  {formatDate(selectedItem.created_at)}
                </div>
                <h4 style={{ margin: 0, fontSize: '1.3rem' }}>
                  {getAnalysisTypeLabel(selectedItem.analysis_type)}
                </h4>
              </div>
              <button
                onClick={handleLoadItem}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: theme === 'light' ? '#3182ce' : '#63b3ed',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Load This
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Code:</h5>
              <pre style={{
                backgroundColor: theme === 'light' ? '#f7fafc' : '#4a5568',
                padding: '1rem',
                borderRadius: '6px',
                overflow: 'auto',
                fontSize: '0.9rem',
                margin: 0
              }}>
                {selectedItem.code_snippet}
              </pre>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Result:</h5>
              <div style={{
                backgroundColor: theme === 'light' ? '#f7fafc' : '#4a5568',
                padding: '1rem',
                borderRadius: '6px',
                fontSize: '0.95rem',
                lineHeight: '1.5'
              }}>
                {renderResultContent(selectedItem)}
              </div>
            </div>
          </div>
        ) : filterHistory(history).length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            color: theme === 'light' ? '#718096' : '#a0aec0' 
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📝</div>
            {selectedType === 'all' ? (
              <div>No history yet. Your analyses will appear here.</div>
            ) : (
              <div>No {getAnalysisTypeLabel(selectedType)} history found.</div>
            )}
          </div>
        ) : (
          <div style={{ padding: '1rem' }}>
            <div style={{ 
              fontSize: '0.9rem', 
              color: theme === 'light' ? '#718096' : '#a0aec0',
              marginBottom: '1rem'
            }}>
              {filterHistory(history).length} item{filterHistory(history).length !== 1 ? 's' : ''}
            </div>
            {filterHistory(history).map((item) => (
              <div
                key={item.id}
                style={{
                  ...itemStyle,
                  backgroundColor: theme === 'light' ? '#ffffff' : '#4a5568',
                  borderLeft: `4px solid ${getAnalysisTypeColor(item.analysis_type)}`
                }}
                onClick={() => handleItemClick(item)}
              >
                <div style={{ 
                  fontSize: '0.8rem', 
                  color: theme === 'light' ? '#718096' : '#a0aec0',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>{formatDate(item.created_at)}</span>
                  <span style={{
                    padding: '0.2rem 0.5rem',
                    backgroundColor: `${getAnalysisTypeColor(item.analysis_type)}20`,
                    color: getAnalysisTypeColor(item.analysis_type),
                    borderRadius: '12px',
                    fontSize: '0.7rem',
                    fontWeight: '500'
                  }}>
                    {getAnalysisTypeLabel(item.analysis_type)}
                  </span>
                </div>
                
                <div style={{ 
                  fontSize: '0.9rem',
                  color: theme === 'light' ? '#4a5568' : '#e2e8f0',
                  marginBottom: '0.75rem',
                  lineHeight: '1.4'
                }}>
                  {getResultPreview(item)}
                </div>
                
                <pre style={{
                  fontSize: '0.8rem',
                  backgroundColor: theme === 'light' ? '#f7fafc' : '#4a5568',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  margin: 0,
                  color: theme === 'light' ? '#718096' : '#a0aec0'
                }}>
                  {truncateCode(item.code_snippet, 70)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to render result content in detail view
const renderResultContent = (item: HistoryItem) => {
  switch (item.analysis_type) {
    case 'docs':
      return (
        <div>
          <h6 style={{ margin: '0 0 0.5rem 0' }}>Documentation:</h6>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
            {item.full_result?.docstring || 'No documentation available'}
          </pre>
        </div>
      );
    case 'tests':
      return (
        <div>
          <h6 style={{ margin: '0 0 0.5rem 0' }}>
            Test Cases ({item.full_result?.test_cases?.length || 0}):
          </h6>
          {item.full_result?.test_cases?.map((test: any, index: number) => (
            <div key={index} style={{ marginBottom: '0.5rem' }}>
              <strong>Test {index + 1}:</strong> {test.name || 'Unnamed test'}
            </div>
          )) || 'No test cases available'}
        </div>
      );
    case 'analysis':
      return (
        <div>
          <h6 style={{ margin: '0 0 0.5rem 0' }}>Analysis Summary:</h6>
          <div>{item.full_result?.summary || 'No summary available'}</div>
        </div>
      );
    case 'refactor':
      return (
        <div>
          <h6 style={{ margin: '0 0 0.5rem 0' }}>Refactored Code:</h6>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
            {item.full_result?.refactored_code || 'No refactored code available'}
          </pre>
        </div>
      );
    case 'explain':
      return (
        <div>
          <h6 style={{ margin: '0 0 0.5rem 0' }}>Explanation:</h6>
          <div>{item.full_result?.explanation || 'No explanation available'}</div>
        </div>
      );
    default:
      return <div>{item.result_summary || 'No details available'}</div>;
  }
};

// Helper function to get analysis type label
const getAnalysisTypeLabel = (type: string) => {
  const labels: { [key: string]: string } = {
    'analysis': 'Basic Analysis',
    'advanced-analysis': 'Advanced Analysis',
    'pattern-detection': 'Pattern Detection',
    'docs': 'Documentation',
    'tests': 'Test Generation',
    'refactor': 'Refactoring',
    'explain': 'Explanation'
  };
  return labels[type] || type;
};

// Helper function to get color for analysis type
const getAnalysisTypeColor = (type: string) => {
  const colors: { [key: string]: string } = {
    'analysis': '#3182ce',
    'advanced-analysis': '#805ad5',
    'pattern-detection': '#d53f8c',
    'docs': '#38a169',
    'tests': '#dd6b20',
    'refactor': '#319795',
    'explain': '#d69e2e'
  };
  return colors[type] || '#718096';
};

export default HistoryPanel;