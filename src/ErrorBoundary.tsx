import { Component, useState, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  componentDidCatch(error: Error) {
    console.error('Render error', error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert">
          Something went wrong.
          <button type="button" onClick={() => this.setState({ failed: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export function CrashButton() {
  const [crash, setCrash] = useState(false);

  if (crash) throw new Error('Test error');

  return (
    <button type="button" onClick={() => setCrash(true)}>
      Test error
    </button>
  );
}
