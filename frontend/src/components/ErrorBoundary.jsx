import React from 'react';
import Button from './ui/Button';
import { FiAlertTriangle } from 'react-icons/fi';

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
    console.error("Uncaught error in application:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    // Or could force a reload
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh', 
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: 'var(--color-bg)'
        }}>
          <FiAlertTriangle size={64} color="var(--color-danger)" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>Oops! Something went wrong.</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', maxWidth: '500px' }}>
            We're sorry, but the application encountered an unexpected error. Please try refreshing the page or returning to the home screen.
          </p>
          <Button variant="primary" onClick={this.handleReset}>
            Return to Home
          </Button>
          
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <div style={{ marginTop: '3rem', textAlign: 'left', maxWidth: '800px', width: '100%', overflow: 'auto', padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ color: '#b91c1c', fontWeight: 'bold', marginBottom: '0.5rem' }}>{this.state.error.toString()}</h3>
              <pre style={{ fontSize: '0.875rem', color: '#7f1d1d' }}>
                {this.state.errorInfo?.componentStack}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
