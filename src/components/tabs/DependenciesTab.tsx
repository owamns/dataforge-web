import React from 'react';

const DependenciesTab: React.FC<{ result: any }> = ({ result }) => {
  return (
    <div className="space-y-4">
      {result.dependencies.map((dep: any, index: number) => (
        <div key={index} className="bg-white rounded-lg p-4 shadow-md border border-gray-100">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="bg-gray-100 px-3 py-1 rounded-md font-medium text-gray-800">
              {dep.source.full_name}
            </div>
            <div className="text-blue-500 font-bold text-xl">
              <i className="fas fa-arrow-right"></i>
            </div>
            <div className="bg-gray-100 px-3 py-1 rounded-md font-medium text-gray-800">
              {dep.target.full_name}
            </div>
            <div className="ml-auto bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">
              {dep.dependency_type}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DependenciesTab;