import * as React from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Button } from "../ui/Button";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-bg p-4 text-center">
          <div className="w-16 h-16 bg-danger-bg text-danger rounded-full flex items-center justify-center mb-6">
            <IconAlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-semibold text-text-primary mb-2">Something went wrong</h1>
          <p className="text-[14px] text-text-secondary max-w-md mb-8">
            The application encountered an unexpected error. Please refresh the page or try again later.
          </p>
          <Button onClick={() => window.location.reload()}>
            Refresh Page
          </Button>
          
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre className="mt-8 p-4 bg-surface-1 border border-border rounded text-left text-[11px] text-text-secondary overflow-x-auto max-w-3xl w-full">
              {this.state.error.stack}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
