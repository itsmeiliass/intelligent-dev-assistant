// src/components/TextResponseDisplay.tsx
interface TextResponseDisplayProps {
  data: any;
  title: string;
  language?: string;
}

const styles = {
  container: {
    backgroundColor: 'white',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden' as const,
  },
  header: {
    backgroundColor: '#f7fafc',
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #e2e8f0',
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: 'bold' as const,
    color: '#2d3748',
  },
  content: {
    padding: '1.5rem',
    fontFamily: 'monospace',
    fontSize: '14px',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap' as const,
    overflowX: 'auto' as const,
    maxHeight: '500px',
    overflowY: 'auto' as const,
  },
  copyButton: {
    position: 'absolute' as const,
    top: '0.5rem',
    right: '0.5rem',
    padding: '0.25rem 0.5rem',
    backgroundColor: '#edf2f7',
    border: '1px solid #cbd5e0',
    borderRadius: '4px',
    fontSize: '0.8rem',
    cursor: 'pointer',
  }
};

function TextResponseDisplay({ data, title, language = 'text' }: TextResponseDisplayProps) {
  const extractTextContent = (responseData: any): string => {
    // Handle different response structures
    if (typeof responseData === 'string') {
      return responseData;
    }
    
    if (responseData.documentation) {
      return responseData.documentation;
    }
    
    if (responseData.test_code) {
      return responseData.test_code;
    }
    
    if (responseData.refactored_code) {
      return responseData.refactored_code;
    }
    
    if (responseData.explanation) {
      return responseData.explanation;
    }
    
    // Fallback: stringify if it's an object but we don't recognize the structure
    if (typeof responseData === 'object') {
      return JSON.stringify(responseData, null, 2);
    }
    
    return String(responseData);
  };

  const content = extractTextContent(data);
  const formattedContent = content.replace(/\\n/g, '\n').replace(/\\"/g, '"');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedContent);
      // You could add a toast notification here
      console.log('Content copied to clipboard');
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={{ position: 'relative' }}>
        <h3 style={styles.header}>{title}</h3>
        <button 
          style={styles.copyButton}
          onClick={handleCopy}
          title="Copy to clipboard"
        >
          📋 Copy
        </button>
      </div>
      <pre style={styles.content}>
        {formattedContent}
      </pre>
    </div>
  );
}

export default TextResponseDisplay;