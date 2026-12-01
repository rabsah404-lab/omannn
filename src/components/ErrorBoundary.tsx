import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail =
        'Something unexpected happened while loading your Oman travel workspace.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          friendlyDetail = `Database access notice (${parsed.operationType || 'sync'}): ${parsed.error}`;
        }
      } catch {
        if (this.state.errorMessage) {
          friendlyDetail = this.state.errorMessage;
        }
      }

      return (
        <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2DBD0] rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-[#B8863B] mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#0B2538]">
              Unable to Complete Action
            </h1>
            <p className="text-xs text-[#4E5D6C] leading-relaxed break-words">
              {friendlyDetail}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.href = '/';
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Return to Home</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
