// src/components/Footer.tsx
const styles = {
  footer: {
    textAlign: 'center' as const,
    marginTop: '3rem',
    padding: '2rem 0',
    color: '#666',
    borderTop: '1px solid #e2e8f0'
  },
  status: {
    display: 'inline-block',
    padding: '0.25rem 0.5rem',
    backgroundColor: '#38a169',
    color: 'white',
    borderRadius: '4px',
    fontSize: '0.8rem',
    marginLeft: '0.5rem'
  }
};

function Footer() {
  return (
    <footer style={styles.footer}>
      <p>
        Intelligent Development Assistant • Backend: 
        <span style={styles.status}>connected</span>
      </p>
      <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
        Ready for AI-powered code analysis and documentation
      </p>
    </footer>
  );
}

export default Footer;