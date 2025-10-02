import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DatabaseSelector from './components/DatabaseSelector';
import TableSelector from './components/TableSelector';
import ResultsDisplay from './components/ResultsDisplay';
import { Table, AnalysisResult } from './types';

type Step = 'database' | 'tables' | 'results';

const App: React.FC = () => {
  const [databases, setDatabases] = useState<string[]>([]);
  const [selectedDatabase, setSelectedDatabase] = useState<string>('');
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTables, setSelectedTables] = useState<Set<string>>(new Set());
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [currentStep, setCurrentStep] = useState<Step>('database');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDatabases = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/databases');
        const result = await response.json();
        if (result.status === 'success') {
          setDatabases(result.data.databases || []);
        } else {
          throw new Error(result.message || 'Error loading databases');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };
    loadDatabases();
  }, []);

  const handleLoadTables = async () => {
    if (!selectedDatabase) return;
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tables/${selectedDatabase}`);
      const result = await response.json();
      if (result.status === 'success') {
        setTables(result.data.tables || []);
        setCurrentStep('tables');
      } else {
        throw new Error(result.message || 'Error loading tables');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTableSelect = (tableName: string) => {
    setSelectedTables(prev => {
      const newSet = new Set(prev);
      if (newSet.has(tableName)) {
        newSet.delete(tableName);
      } else {
        newSet.add(tableName);
      }
      return newSet;
    });
  };

  const handleAnalyze = async () => {
    if (selectedTables.size === 0) return;
    try {
      setIsLoading(true);
      setCurrentStep('results');
      setAnalysisResult(null); // Clear previous results
      const response = await fetch('/api/analyze-dependencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tables: Array.from(selectedTables),
          database: selectedDatabase,
        }),
      });
      const result = await response.json();
      if (result.status === 'success') {
        setAnalysisResult(result.data);
      } else {
        throw new Error(result.message || 'Error analyzing dependencies');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!analysisResult) return;
    const dataStr = JSON.stringify(analysisResult, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dependency-analysis-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleNewAnalysis = () => {
    setSelectedDatabase('');
    setTables([]);
    setSelectedTables(new Set());
    setAnalysisResult(null);
    setCurrentStep('database');
  };

  return (
    <div className="container mx-auto p-8">
      <Header />
      <main>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline"> {error}</span>
            <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setError(null)}>
              <svg className="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
            </span>
          </div>
        )}

        {currentStep === 'database' && (
          <DatabaseSelector
            databases={databases}
            selectedDatabase={selectedDatabase}
            onDatabaseChange={setSelectedDatabase}
            onLoadTables={handleLoadTables}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'tables' && (
          <TableSelector
            tables={tables}
            selectedTables={selectedTables}
            onTableSelect={handleTableSelect}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'results' && (
          <ResultsDisplay
            analysisResult={analysisResult}
            onNewAnalysis={handleNewAnalysis}
            onExport={handleExport}
          />
        )}
      </main>
    </div>
  );
};

export default App;