// src/components/AnalysisDisplay.tsx
import { useState } from 'react';
import QualityScoreCard from './QualityScoreCard';
import MetricsDashboard from './MetricsDashboard';
import FunctionBreakdown from './FunctionBreakdown';
import RecommendationsPanel from './RecommendationsPanel';
import AdvancedMetrics from './AdvancedMetrics';
import DocumentationModal from './DocumentationModal';
import { documentationData } from '../data/documentation';

interface AnalysisDisplayProps {
  result: any;
}

function AnalysisDisplay({ result }: AnalysisDisplayProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', content: '' });

  const qualityScore = result.analysis?.quality_score || 0;
  const metrics = result.analysis?.radon_metrics;
  const lizardMetrics = result.analysis?.lizard_metrics;
  const recommendations = result.analysis?.recommendations || [];

  const handleExplain = (title: string, content: string) => {
    setModalContent({ title, content });
    setModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <QualityScoreCard score={qualityScore} onExplain={handleExplain} />

      <MetricsDashboard 
        metrics={metrics} 
        lizardMetrics={lizardMetrics} 
        onExplain={handleExplain}
      />

      <FunctionBreakdown 
        functions={metrics?.cyclomatic_complexity?.functions} 
        // if needed: onExplain={handleExplain}
      />

      {recommendations.length > 0 && (
        <RecommendationsPanel recommendations={recommendations} />
      )}

      <AdvancedMetrics analysis={result.analysis} />

      <DocumentationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalContent.title}
        content={modalContent.content}
      />
    </div>
  );
}

export default AnalysisDisplay;
