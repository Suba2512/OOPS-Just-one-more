import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error) {
    console.error('Game error boundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#111512] p-6 text-[#F1F2E9]">
          <div className="brutal-panel-lime max-w-md p-6">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
              Renderer Fallback
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase">Something stalled in 3D view.</h1>
            <p className="mt-2 font-mono text-xs text-[#737B70]">{this.state.message}</p>
            <button
              className="brutal-btn brutal-btn-primary mt-5 px-4 py-2 text-xs"
              onClick={() => window.location.reload()}
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
