import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center mb-12">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-lg border border-white/20">
        <div className="flex items-center justify-center gap-4 mb-2">
          <i className="fas fa-project-diagram text-4xl text-blue-500"></i>
          <h1 className="text-4xl font-bold text-gray-800">DataForge</h1>
        </div>
        <p className="text-lg text-gray-500">Analizador de Dependencias de Base de Datos</p>
      </div>
    </header>
  );
};

export default Header;