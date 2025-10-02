import React from 'react';
import { AnalysisResult } from '../types';
import OverviewTab from './tabs/OverviewTab';
import ObjectsTab from './tabs/ObjectsTab';
import GraphTab from './tabs/GraphTab';
import DependenciesTab from './tabs/DependenciesTab';

interface ResultsDisplayProps {
  analysisResult: AnalysisResult | null;
  onNewAnalysis: () => void;
  onExport: () => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  analysisResult,
  onNewAnalysis,
  onExport,
}) => {
  const [activeTab, setActiveTab] = React.useState('overview');

  if (!analysisResult) {
    return (
      <section className="bg-white/95 backdrop-blur-md rounded-2xl p-10 mb-8 shadow-lg border border-white/20 text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
        <h3 className="text-2xl font-semibold text-gray-800">Analizando dependencias...</h3>
        <p className="text-gray-500">Esto puede tomar unos momentos</p>
      </section>
    );
  }

  const { all_objects, dependencies } = analysisResult;
  const totalObjects = all_objects.length;
  const totalDependencies = dependencies.length;
  const totalSchemas = new Set(all_objects.map((obj: any) => obj.schema)).size;

  const tabs = [
    { id: 'overview', label: 'Vista General', icon: 'fa-chart-pie' },
    { id: 'objects', label: 'Objetos', icon: 'fa-list' },
    { id: 'graph', label: 'Gráfico', icon: 'fa-project-diagram' },
    { id: 'dependencies', label: 'Dependencias', icon: 'fa-sitemap' },
  ];

  return (
    <section className="bg-white/95 backdrop-blur-md rounded-2xl p-10 mb-8 shadow-lg border border-white/20 transition-all duration-300 hover:shadow-xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-400 text-white rounded-full flex items-center justify-center font-bold text-lg">3</div>
        <h2 className="text-3xl font-semibold text-gray-800">Resultados del Análisis</h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
          <i className="fas fa-table text-3xl text-blue-500"></i>
          <div>
            <h3 className="text-3xl font-bold text-gray-800">{totalObjects}</h3>
            <p className="text-gray-500">Objetos Afectados</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
          <i className="fas fa-link text-3xl text-blue-500"></i>
          <div>
            <h3 className="text-3xl font-bold text-gray-800">{totalDependencies}</h3>
            <p className="text-gray-500">Dependencias</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
          <i className="fas fa-layer-group text-3xl text-blue-500"></i>
          <div>
            <h3 className="text-3xl font-bold text-gray-800">{totalSchemas}</h3>
            <p className="text-gray-500">Esquemas</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-gray-100 rounded-xl p-2 mb-8 flex gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 p-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-3 ${
              activeTab === tab.id ? 'bg-white text-gray-800 shadow' : 'text-gray-500 hover:bg-white/50'
            }`}
          >
            <i className={`fas ${tab.icon}`}></i>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && <OverviewTab result={analysisResult} />}
        {activeTab === 'objects' && <ObjectsTab result={analysisResult} />}
        {activeTab === 'graph' && <GraphTab result={analysisResult} />}
        {activeTab === 'dependencies' && <DependenciesTab result={analysisResult} />}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mt-8">
        <button onClick={onExport} className="px-6 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all duration-300 flex items-center gap-2">
          <i className="fas fa-download"></i>
          Exportar JSON
        </button>
        <button onClick={onNewAnalysis} className="px-6 py-3 rounded-lg font-semibold border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-all duration-300 flex items-center gap-2">
          <i className="fas fa-redo"></i>
          Nuevo Análisis
        </button>
      </div>
    </section>
  );
};

export default ResultsDisplay;