
import React from 'react';
import Dashboard from './components/Dashboard';
import Header from './components/Header';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8">
        <Dashboard />
      </main>
      <footer className="text-center p-4 text-gray-600 text-sm">
        <p>IoT Accident Detection Dashboard | Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;