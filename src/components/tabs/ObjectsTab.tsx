import React, { useState } from 'react';

const ObjectsTab: React.FC<{ result: any }> = ({ result }) => {
  const [typeFilter, setTypeFilter] = useState('');
  const [schemaFilter, setSchemaFilter] = useState('');

  const types = [...new Set(result.all_objects.map((obj: any) => obj.type))];
  const schemas = [...new Set(result.all_objects.map((obj: any) => obj.schema))];

  const filteredObjects = result.all_objects.filter((obj: any) => {
    const matchesType = !typeFilter || obj.type === typeFilter;
    const matchesSchema = !schemaFilter || obj.schema === schemaFilter;
    return matchesType && matchesSchema;
  });

  const typeColorMap: { [key: string]: string } = {
    'table': 'border-red-500',
    'view': 'border-yellow-500',
    'procedure': 'border-purple-500',
    'function': 'border-green-500',
    'trigger': 'border-orange-500',
  };

  return (
    <div>
      <div className="flex gap-8 mb-8 bg-gray-50 p-4 rounded-xl">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-600 mb-2">Filtrar por tipo:</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos los tipos</option>
            {types.map((type: any) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-600 mb-2">Filtrar por esquema:</label>
          <select
            value={schemaFilter}
            onChange={(e) => setSchemaFilter(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos los esquemas</option>
            {schemas.map((schema: any) => (
              <option key={schema} value={schema}>{schema}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredObjects.map((obj: any) => (
          <div key={obj.full_name} className={`bg-white rounded-lg p-4 shadow-md border-l-4 ${typeColorMap[obj.type.toLowerCase()] || 'border-gray-400'}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold text-gray-800">{obj.full_name}</div>
                <div className="text-sm text-gray-500">{obj.schema}</div>
              </div>
              <div className="text-xs font-semibold bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{obj.type}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ObjectsTab;