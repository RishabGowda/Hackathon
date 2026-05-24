import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-industrial-950">
          <div className="glass-card p-8 text-center max-w-md">
            <h2 className="text-xl font-bold text-industrial-danger mb-2">Something went wrong</h2>
            <p className="text-gray-400 mb-4">Please refresh the page or contact support.</p>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
