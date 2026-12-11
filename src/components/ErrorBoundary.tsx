import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render-time crashes (e.g. from corrupted localStorage data) instead of a white screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="text-lg font-bold">A apărut o eroare</h1>
          <p className="max-w-md text-sm text-mint-700 dark:text-mint-300">
            Datele salvate local par corupte. Poți reseta aplicația (datele de progres se vor pierde) sau
            reîncerca.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="focus-ring rounded-lg bg-mint-600 px-4 py-2 text-sm font-semibold text-white hover:bg-mint-700"
              onClick={() => this.setState({ error: null })}
            >
              Reîncearcă
            </button>
            <button
              type="button"
              className="focus-ring rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              onClick={() => {
                localStorage.removeItem('interviewprep-store');
                window.location.reload();
              }}
            >
              Resetează datele
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
