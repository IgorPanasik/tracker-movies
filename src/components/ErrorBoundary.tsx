import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main>
          <div className="wrapper">
            <section className="page-state">
              <h1>Something went wrong</h1>
              <p className="page-state__text">
                Reload the page or go back to the movie list.
              </p>
              <div className="page-state__actions">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="button button--primary"
                >
                  Reload
                </button>
                <a href="/" className="button button--secondary">
                  Back to movies
                </a>
              </div>
            </section>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
