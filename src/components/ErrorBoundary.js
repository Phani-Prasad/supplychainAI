import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ margin: '20px', padding: '30px', textAlign: 'center' }}>
          <h2 style={{ color: '#dc3545', marginBottom: '16px' }}>🚨 Component Error</h2>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Something went wrong with the AI Agents component. This is likely due to missing data or configuration.
          </p>
          <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            <h4>Error Details:</h4>
            <pre style={{ color: '#dc3545', fontSize: '0.9rem', textAlign: 'left' }}>
              {this.state.error && this.state.error.toString()}
            </pre>
          </div>
          <button 
            className="btn"
            onClick={() => {
              this.setState({ hasError: false, error: null, errorInfo: null });
              window.location.reload();
            }}
          >
            🔄 Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;