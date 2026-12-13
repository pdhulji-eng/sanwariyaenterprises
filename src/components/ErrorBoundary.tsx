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
      message: error.message || 'Unexpected error occurred',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-light-background flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[20px] bg-light-surface border border-light-outline-variant/50 shadow-md p-6 text-center flex flex-col gap-3">
            <span
              className="material-symbols-outlined text-[40px] text-crimson-red mx-auto"
              aria-hidden="true"
            >
              error
            </span>
            <h1 className="font-headline text-lg font-bold text-light-on-surface">
              कुछ गड़बड़ी हुई / Something went wrong
            </h1>
            <p className="font-body text-xs text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] w-full rounded-[12px] bg-crimson-red text-on-crimson-red font-label text-sm font-semibold cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
