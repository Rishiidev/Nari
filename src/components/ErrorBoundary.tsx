import React from 'react';
import { db } from '../lib/db';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare state: ErrorBoundaryState;
  declare props: Readonly<ErrorBoundaryProps>;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Nari Error Boundary caught:', error, errorInfo);
  }

  handleEmergencyExport = async () => {
    try {
      const entries = await db.getEntries();
      const settings = await db.getSettings();
      const blob = new Blob(
        [JSON.stringify({ entries, settings, exportedAt: new Date().toISOString() }, null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nari-emergency-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Export failed. Your data is still safe in IndexedDB.');
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fdfcfb] flex flex-col items-center justify-center p-8 text-center">
          <div className="max-w-sm space-y-6">
            <div className="w-20 h-20 mx-auto bg-red-50 rounded-full flex items-center justify-center text-4xl">
              ⚠️
            </div>
            <h1 className="text-2xl font-serif text-[#3d1e14]">Something went wrong</h1>
            <p className="text-sm text-[#a54231] leading-relaxed">
              Nari encountered an unexpected error. Your data is safe in your browser — 
              export it first, then try reloading.
            </p>
            <div className="space-y-3 pt-4">
              <button
                onClick={this.handleEmergencyExport}
                className="w-full py-4 bg-[#3d1e14] text-white rounded-2xl font-medium active:scale-95 transition-transform"
              >
                📦 Emergency Export (JSON)
              </button>
              <button
                onClick={this.handleReload}
                className="w-full py-4 bg-white border border-[#e8d5d0] text-[#3d1e14] rounded-2xl font-medium active:scale-95 transition-transform"
              >
                🔄 Reload App
              </button>
            </div>
            {this.state.error && (
              <details className="text-left text-xs text-[#a54231] bg-red-50 p-3 rounded-xl">
                <summary className="cursor-pointer font-medium">Error details</summary>
                <pre className="mt-2 overflow-auto whitespace-pre-wrap break-words">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
