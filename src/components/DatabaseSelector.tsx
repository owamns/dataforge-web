import React from 'react';

interface DatabaseSelectorProps {
  databases: string[];
  selectedDatabase: string;
  onDatabaseChange: (db: string) => void;
  onLoadTables: () => void;
  isLoading: boolean;
}

const DatabaseSelector: React.FC<DatabaseSelectorProps> = ({
  databases,
  selectedDatabase,
  onDatabaseChange,
  onLoadTables,
  isLoading,
}) => {
  return (
    <section className="bg-white/95 backdrop-blur-md rounded-2xl p-10 mb-8 shadow-lg border border-white/20 transition-all duration-300 hover:shadow-xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-400 text-white rounded-full flex items-center justify-center font-bold text-lg">1</div>
        <h2 className="text-3xl font-semibold text-gray-800">Seleccionar Base de Datos</h2>
      </div>
      <div className="mb-6">
        <label htmlFor="database-select" className="block mb-2 font-medium text-gray-600">Base de Datos:</label>
        <div className="relative">
          <select
            id="database-select"
            value={selectedDatabase}
            onChange={(e) => onDatabaseChange(e.target.value)}
            className="w-full p-3 pr-10 border-2 border-gray-200 rounded-lg text-base bg-white appearance-none transition-all duration-300 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          >
            <option value="">{databases.length ? "Seleccionar base de datos..." : "Cargando bases de datos..."}</option>
            {databases.map(db => (
              <option key={db} value={db}>{db}</option>
            ))}
          </select>
          <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"></i>
        </div>
      </div>
      <button
        onClick={onLoadTables}
        disabled={!selectedDatabase || isLoading}
        className="w-full flex items-center justify-center gap-3 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold text-base transition-all duration-300 hover:shadow-lg hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
            <span>Cargando...</span>
          </>
        ) : (
          <span>Cargar Tablas</span>
        )}
      </button>
    </section>
  );
};

export default DatabaseSelector;