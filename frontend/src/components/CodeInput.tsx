// src/components/CodeInput.tsx
import { useState } from 'react';

interface CodeInputProps {
  code: string;
  onCodeChange: (code: string) => void;
  onError: (error: string | null) => void;
  isLoading: boolean;
}

const styles = {
  container: {
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1.5rem'
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem',
    borderBottom: '2px solid #e2e8f0',
    paddingBottom: '1rem'
  },
  tab: {
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    backgroundColor: 'transparent'
  },
  activeTab: {
    backgroundColor: '#3182ce',
    color: 'white'
  },
  textarea: {
    width: '100%',
    minHeight: '200px',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '14px',
    resize: 'vertical' as const
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    marginBottom: '1rem'
  },
  button: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3182ce',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '1rem'
  },
  disabledButton: {
    opacity: 0.6,
    cursor: 'not-allowed'
  }
};

function CodeInput({ code, onCodeChange, onError, isLoading }: CodeInputProps) {
  const [activeTab, setActiveTab] = useState<'paste' | 'github' | 'upload'>('paste');
  const [githubUrl, setGithubUrl] = useState('');

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onCodeChange(e.target?.result as string);
        onError(null);
      };
      reader.readAsText(file);
    }
  };

  const fetchFromGithub = async () => {
    if (!githubUrl) {
      onError('Please enter a GitHub URL');
      return;
    }

    try {
      onError(null);
      // Use your backend's GitHub endpoint
      const response = await fetch(`http://localhost:8000/api/github/repo/${encodeURIComponent(githubUrl)}/contents`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch from GitHub');
      }

      const data = await response.json();
      // For simplicity, just get the first file content
      if (data.length > 0 && data[0].download_url) {
        const contentResponse = await fetch(data[0].download_url);
        const content = await contentResponse.text();
        onCodeChange(content);
      }
    } catch (error) {
      onError('Failed to load from GitHub. Please check the URL.');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.tabs}>
        <button 
          style={{...styles.tab, ...(activeTab === 'paste' && styles.activeTab)}}
          onClick={() => setActiveTab('paste')}
        >
          📝 Paste Code
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === 'github' && styles.activeTab)}}
          onClick={() => setActiveTab('github')}
        >
          🔗 GitHub URL
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === 'upload' && styles.activeTab)}}
          onClick={() => setActiveTab('upload')}
        >
          📁 Upload File
        </button>
      </div>

      {activeTab === 'paste' && (
        <textarea
          style={styles.textarea}
          value={code}
          onChange={(e) => {
            onCodeChange(e.target.value);
            onError(null);
          }}
          placeholder="Paste your code here..."
          disabled={isLoading}
        />
      )}

      {activeTab === 'github' && (
        <div>
          <input
            style={styles.input}
            type="text"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/owner/repo/blob/main/file.py"
            disabled={isLoading}
          />
          <button 
            style={{...styles.button, ...(isLoading && styles.disabledButton)}}
            onClick={fetchFromGithub}
            disabled={isLoading}
          >
            Load from GitHub
          </button>
        </div>
      )}

      {activeTab === 'upload' && (
        <div>
          <input
            type="file"
            onChange={handleFileUpload}
            accept=".py,.js,.java,.cpp,.txt"
            disabled={isLoading}
          />
          <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
            Supports: Python, JavaScript, Java, C++, Text files
          </p>
        </div>
      )}
    </div>
  );
}

export default CodeInput;