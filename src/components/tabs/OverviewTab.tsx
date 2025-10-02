import React from 'react';

const BreakdownCard: React.FC<{ title: string; data: { [key: string]: number } }> = ({ title, data }) => (
  <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
    <h4 className="text-lg font-semibold text-gray-800 mb-4">{title}</h4>
    <div className="space-y-2">
      {Object.entries(data)
        .sort(([, a], [, b]) => b - a)
        .map(([key, value]) => (
          <div key={key} className="flex justify-between items-center bg-gray-50 p-2 rounded-md">
            <span className="text-sm font-medium text-gray-700">{key}</span>
            <span className="text-sm font-bold text-white bg-blue-500 px-2 py-1 rounded-full">{value}</span>
          </div>
        ))}
    </div>
  </div>
);

const CriticalObjectsCard: React.FC<{ title: string; data: [string, number][] }> = ({ title, data }) => (
  <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
    <h4 className="text-lg font-semibold text-gray-800 mb-4">{title}</h4>
    <div className="space-y-2">
      {data.slice(0, 5).map(([objectName, connections]) => (
        <div key={objectName} className="flex justify-between items-center bg-red-50 p-2 rounded-md border-l-4 border-red-400">
          <span className="text-sm font-medium text-gray-700">{objectName}</span>
          <span className="text-sm font-semibold text-red-600">{connections} conexiones</span>
        </div>
      ))}
    </div>
  </div>
);

const OverviewTab: React.FC<{ result: any }> = ({ result }) => {
  const objectsByType = result.all_objects.reduce((acc: any, obj: any) => {
    acc[obj.type] = (acc[obj.type] || 0) + 1;
    return acc;
  }, {});

  const objectsBySchema = result.all_objects.reduce((acc: any, obj: any) => {
    acc[obj.schema] = (acc[obj.schema] || 0) + 1;
    return acc;
  }, {});

  const dependencyTypes = result.dependencies.reduce((acc: any, dep: any) => {
    acc[dep.dependency_type] = (acc[dep.dependency_type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <BreakdownCard title="Objetos por Tipo" data={objectsByType} />
      <BreakdownCard title="Objetos por Esquema" data={objectsBySchema} />
      <BreakdownCard title="Tipos de Dependencias" data={dependencyTypes} />
      <CriticalObjectsCard title="Objetos Críticos" data={result.impact_report.critical_objects} />
    </div>
  );
};

export default OverviewTab;