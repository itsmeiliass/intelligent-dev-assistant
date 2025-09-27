// src/components/ExportButton.tsx
import React from 'react';

interface ExportButtonProps {
  data: any;
  filename: string;
  type: 'json' | 'pdf' | 'markdown';
  disabled?: boolean;
}

const ExportButton: React.FC<ExportButtonProps> = ({ 
  data, 
  filename, 
  type, 
  disabled = false 
}) => {
  const exportData = () => {
    let content: string;
    let mimeType: string;
    let extension: string;

    switch (type) {
      case 'json':
        content = JSON.stringify(data, null, 2);
        mimeType = 'application/json';
        extension = '.json';
        break;
      case 'markdown':
        content = generateMarkdown(data);
        mimeType = 'text/markdown';
        extension = '.md';
        break;
      case 'pdf':
        generatePDF(data, filename);
        return;
      default:
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const generateMarkdown = (data: any): string => {
    // Convert analysis data to markdown
    return `# Code Analysis Report\n\n${JSON.stringify(data, null, 2)}`;
  };

  const generatePDF = async (data: any, filename: string) => {
    // PDF generation logic (would use a library like jsPDF)
    console.log('PDF generation would go here');
  };

  const getButtonLabel = () => {
    switch (type) {
      case 'json': return 'Export JSON';
      case 'pdf': return 'Export PDF';
      case 'markdown': return 'Export Markdown';
      default: return 'Export';
    }
  };

  return (
    <button
      onClick={exportData}
      disabled={disabled}
      style={{
        padding: '0.5rem 1rem',
        border: '1px solid #ddd',
        borderRadius: '4px',
        backgroundColor: 'white',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        fontSize: '0.9rem'
      }}
      title={disabled ? 'No data to export' : `Export as ${type.toUpperCase()}`}
    >
      💾 {getButtonLabel()}
    </button>
  );
};

export default ExportButton;