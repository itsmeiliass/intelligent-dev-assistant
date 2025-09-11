// src/components/BasicAnalysisDisplay.tsx
interface BasicAnalysisDisplayProps {
  result: any;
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
    padding: '1.5rem',
    borderBottom: '1px solid #e2e8f0',
    margin: 0,
  },
  title: {
    fontSize: '1.3rem',
    fontWeight: 'bold' as const,
    color: '#2d3748',
    margin: '0 0 0.5rem 0',
  },
  summary: {
    color: '#4a5568',
    lineHeight: '1.5',
    margin: 0,
  },
  content: {
    padding: '1.5rem',
  },
  section: {
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: 'bold' as const,
    color: '#2d3748',
    margin: '0 0 1rem 0',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #e2e8f0',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  statCard: {
    backgroundColor: '#f7fafc',
    padding: '1rem',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
    textAlign: 'center' as const,
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold' as const,
    color: '#3182ce',
    margin: '0 0 0.25rem 0',
  },
  statLabel: {
    color: '#718096',
    fontSize: '0.9rem',
    margin: 0,
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  listItem: {
    padding: '0.75rem',
    borderBottom: '1px solid #edf2f7',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  functionName: {
    fontFamily: 'monospace',
    fontWeight: 'bold' as const,
    color: '#2d3748',
  },
  functionArgs: {
    fontFamily: 'monospace',
    color: '#718096',
    fontSize: '0.9rem',
  },
  functionLine: {
    color: '#a0aec0',
    fontSize: '0.8rem',
  },
  docstring: {
    backgroundColor: '#f0fff4',
    padding: '0.5rem',
    borderRadius: '4px',
    margin: '0.5rem 0 0 0',
    fontSize: '0.9rem',
    color: '#22543d',
    fontStyle: 'italic' as const,
  },
  importItem: {
    padding: '0.5rem 0',
    borderBottom: '1px solid #edf2f7',
    fontFamily: 'monospace',
  },
  classItem: {
    padding: '0.75rem',
    backgroundColor: '#ebf8ff',
    borderRadius: '4px',
    margin: '0.5rem 0',
    border: '1px solid #bee3f8',
  },
  className: {
    fontWeight: 'bold' as const,
    color: '#3182ce',
    margin: '0 0 0.25rem 0',
  },
  emptyState: {
    color: '#a0aec0',
    fontStyle: 'italic' as const,
    textAlign: 'center' as const,
    padding: '2rem',
  }
};

function BasicAnalysisDisplay({ result }: BasicAnalysisDisplayProps) {
  const analysis = result.analysis || {};
  const functions = analysis.functions || [];
  const classes = analysis.classes || [];
  const imports = analysis.imports || [];
  const summary = result.summary || '';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>📊 Code Structure Analysis</h2>
        <p style={styles.summary}>{summary}</p>
      </div>

      <div style={styles.content}>
        {/* Statistics Overview */}
        <div style={styles.grid}>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{functions.length}</div>
            <div style={styles.statLabel}>Functions</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{classes.length}</div>
            <div style={styles.statLabel}>Classes</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{imports.length}</div>
            <div style={styles.statLabel}>Imports</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>
              {analysis.success ? '✅' : '❌'}
            </div>
            <div style={styles.statLabel}>Analysis Status</div>
          </div>
        </div>

        {/* Functions Section */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🧩 Functions ({functions.length})</h3>
          {functions.length > 0 ? (
            <ul style={styles.list}>
              {functions.map((func: any, index: number) => (
                <li key={index} style={styles.listItem}>
                  <div>
                    <div style={styles.functionName}>
                      {func.name}(
                      <span style={styles.functionArgs}>
                        {func.args.join(', ')}
                      </span>
                      )
                    </div>
                    {func.docstring && (
                      <div style={styles.docstring}>
                        {func.docstring}
                      </div>
                    )}
                  </div>
                  <div style={styles.functionLine}>
                    Line {func.lineno}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div style={styles.emptyState}>No functions found</div>
          )}
        </div>

        {/* Classes Section */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🏗️ Classes ({classes.length})</h3>
          {classes.length > 0 ? (
            <div>
              {classes.map((cls: any, index: number) => (
                <div key={index} style={styles.classItem}>
                  <div style={styles.className}>{cls.name}</div>
                  <div style={styles.functionLine}>Line {cls.lineno}</div>
                  {cls.docstring && (
                    <div style={styles.docstring}>
                      {cls.docstring}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.emptyState}>No classes found</div>
          )}
        </div>

        {/* Imports Section */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>📦 Imports ({imports.length})</h3>
          {imports.length > 0 ? (
            <ul style={styles.list}>
              {imports.map((imp: any, index: number) => (
                <li key={index} style={styles.importItem}>
                  {imp.type === 'import' ? (
                    `import ${imp.module}${imp.alias ? ` as ${imp.alias}` : ''}`
                  ) : (
                    `from ${imp.module} import ${imp.name}${imp.alias ? ` as ${imp.alias}` : ''}`
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div style={styles.emptyState}>No imports found</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BasicAnalysisDisplay;