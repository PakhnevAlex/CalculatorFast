import React, { useState } from 'react';
import { CalculatorProvider } from './store/CalculatorContext';
import { CalculatorPage } from './pages/CalculatorPage';
import { SettingsPage } from './pages/SettingsPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Logger } from './components/Logger';

export default function App() {
  const [page, setPage] = useState<'calc' | 'settings'>('calc');
  return (
    <ErrorBoundary>
      <CalculatorProvider>
        <div className="min-h-screen bg-gray-50 p-4">
          {page === 'calc' ? <CalculatorPage onNavigate={setPage} /> : <SettingsPage onNavigate={setPage} />}
          <Logger />
        </div>
      </CalculatorProvider>
    </ErrorBoundary>
  );
}