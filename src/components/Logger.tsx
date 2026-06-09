import { useEffect, useState } from 'react';

interface LogEntry {
    type: 'log' | 'error' | 'warn';
    message: string;
    timestamp: number;
}

export const Logger = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const originalError = console.error;
        const originalWarn = console.warn;
        const originalLog = console.log;

        const addLog = (type: LogEntry['type'], message: string) => {
            setLogs(prev => [...prev.slice(-99), { type, message, timestamp: Date.now() }]);
        };

        console.error = (...args) => {
            addLog('error', args.map(String).join(' '));
            originalError.apply(console, args);
        };
        console.warn = (...args) => {
            addLog('warn', args.map(String).join(' '));
            originalWarn.apply(console, args);
        };
        console.log = (...args) => {
            addLog('log', args.map(String).join(' '));
            originalLog.apply(console, args);
        };

        const handleError = (e: ErrorEvent) => addLog('error', e.message);
        const handleRejection = (e: PromiseRejectionEvent) => addLog('error', String(e.reason));
        window.addEventListener('error', handleError);
        window.addEventListener('unhandledrejection', handleRejection);

        return () => {
            console.error = originalError;
            console.warn = originalWarn;
            console.log = originalLog;
            window.removeEventListener('error', handleError);
            window.removeEventListener('unhandledrejection', handleRejection);
        };
    }, []);

    if (!visible) {
        return (
            <button
                onClick={() => setVisible(true)}
                className="fixed bottom-2 right-2 bg-gray-800 text-white px-2 py-1 rounded text-xs z-50 shadow-lg"
            >
                📋 Логи ({logs.length})
            </button>
        );
    }

    return (
        <div className="fixed bottom-2 right-2 w-96 max-h-96 bg-black bg-opacity-90 text-white p-2 rounded shadow-lg z-50 overflow-auto text-xs font-mono">
            <div className="flex justify-between items-center mb-2 sticky top-0 bg-black">
                <span className="font-bold">Консоль приложения</span>
                <button onClick={() => setVisible(false)} className="text-white">✕</button>
            </div>
            <div className="space-y-1">
                {logs.length === 0 && <div className="text-gray-400">Нет сообщений</div>}
                {logs.map((log, idx) => (
                    <div key={idx} className={`border-l-2 pl-1 ${log.type === 'error' ? 'border-red-500 text-red-300' : log.type === 'warn' ? 'border-yellow-500 text-yellow-300' : 'border-gray-500'}`}>
                        {new Date(log.timestamp).toLocaleTimeString()} {log.type}: {log.message}
                    </div>
                ))}
            </div>
        </div>
    );
};