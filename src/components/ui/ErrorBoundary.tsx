import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#0a0a0f',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              background: 'rgba(13,13,20,0.9)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '40px',
              maxWidth: '480px',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠</div>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 700,
                marginBottom: '8px',
                color: '#fff',
              }}
            >
              Something went wrong loading this page
            </h2>
            <div
              style={{
                fontSize: '14px',
                color: '#64748b',
                marginBottom: '24px',
                lineHeight: 1.6,
              }}
            >
              The page could not be loaded. This may be due to a temporary
              network issue or a server restart. Please try again.
              {this.state.error && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '12px',
                    background: 'rgba(239,68,68,0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#ef4444',
                  }}
                >
                  <strong>Error:</strong> {this.state.error.message}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={this.handleRetry}
                style={{
                  background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 24px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Retry
              </button>
              <button
                onClick={() => (window.location.href = '/')}
                style={{
                  background: 'transparent',
                  color: '#a855f7',
                  border: '1px solid rgba(168,85,247,0.5)',
                  borderRadius: '8px',
                  padding: '10px 24px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
