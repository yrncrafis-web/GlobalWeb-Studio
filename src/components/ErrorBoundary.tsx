import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('GlobalWeb Studio ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090E] text-[#F4F6FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0D111A] border border-white/10 rounded-xl p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              GlobalWeb Studio encountered an unexpected error. You can reload the page to recover.
            </p>
            <pre className="mt-4 p-3 rounded-lg bg-[#07090E] border border-white/10 text-xs font-mono text-rose-300 overflow-x-auto whitespace-pre-wrap break-words">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-4 py-2 text-sm font-medium bg-cyan-400 text-[#07090E] rounded-lg hover:bg-cyan-300 transition-colors"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
