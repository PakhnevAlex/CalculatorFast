import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div className="p-4 m-4 bg-red-50 border border-red-300 rounded-lg">
                    <h2 className="text-red-700 font-bold text-sm">Ошибка в приложении</h2>
                    <pre className="text-xs bg-white p-2 rounded overflow-auto mt-2 max-h-40 whitespace-pre-wrap">
                        {this.state.error?.message}
                    </pre>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-3 px-3 py-1 bg-red-600 text-white rounded text-xs"
                    >
                        Перезагрузить
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}