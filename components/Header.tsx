
import React from 'react';
import { CarCrashIcon } from './icons';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <CarCrashIcon className="h-8 w-8 text-red-500" />
            <span className="ml-3 text-xl font-bold text-white">
              IoT Accident Detection System
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
