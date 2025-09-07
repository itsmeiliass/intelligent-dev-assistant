// src/components/Header.tsx
const styles = {
  header: {
    textAlign: 'center' as const,
    marginBottom: '2rem'
  },
  heading: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#3182ce',
    margin: 0
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    margin: '0.5rem 0 0 0'
  }
};

function Header() {
  return (
    <header style={styles.header}>
      <h1 style={styles.heading}>🧠 Intelligent Development Assistant</h1>
      <p style={styles.subtitle}>AI-powered code analysis and documentation</p>
    </header>
  );
}

export default Header;