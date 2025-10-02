import React from 'react';

interface Table {
  full_name: string;
  schema: string;
  name: string;
}

interface TableSelectorProps {
  tables: Table[];
  selectedTables: Set<string>;
  onTableSelect: (tableName: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

const TableSelector: React.FC<TableSelectorProps> = ({
  tables,
  selectedTables,
  onTableSelect,
  onAnalyze,
  isLoading,
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredTables = tables.filter(table =>
    table.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className="bg-white/95 backdrop-blur-md rounded-2xl p-10 mb-8 shadow-lg border border-white/20 transition-all duration-300 hover:shadow-xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-400 text-white rounded-full flex items-center justify-center font-bold text-lg">2</div>
        <h2 className="text-3xl font-semibold text-gray-800">Seleccionar Tablas</h2>
      </div>

      <div className="mb-8 relative max-w-md">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
        <input
          type="text"
          placeholder="Buscar tablas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-3 pl-12 border-2 border-gray-200 rounded-lg text-base bg-white appearance-none transition-all duration-300 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div className="md:col-span-1 bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Tablas Seleccionadas ({selectedTables.size})
          </h3>
          <div className="flex flex-wrap gap-2">
            {Array.from(selectedTables).map(table => (
              <div key={table} className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                <span>{table}</span>
                <button onClick={() => onTableSelect(table)} className="bg-white/20 rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-white/40">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Tablas Disponibles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
            {filteredTables.map(table => (
              <div
                key={table.full_name}
                onClick={() => onTableSelect(table.full_name)}
                className={`p-4 rounded-lg cursor-pointer transition-all duration-200 text-center border-2 ${
                  selectedTables.has(table.full_name)
                    ? 'bg-blue-100 border-blue-500 text-blue-800'
                    : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-md'
                }`}
              >
                <div className="text-xs text-gray-500">{table.schema}</div>
                <div className="font-semibold text-gray-800">{table.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onAnalyze}
        disabled={selectedTables.size === 0 || isLoading}
        className="w-full flex items-center justify-center gap-3 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold text-base transition-all duration-300 hover:shadow-lg hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
            <span>Analizando...</span>
          </>
        ) : (
          <span>Analizar Dependencias</span>
        )}
      </button>
    </section>
  );
};

export default TableSelector;