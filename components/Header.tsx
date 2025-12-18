
import React from 'react';
import { Pill } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b sticky top-0 z-10 px-4 py-4 flex items-center gap-3">
      <div className="bg-blue-600 p-2 rounded-xl">
        <Pill className="text-white w-6 h-6" />
      </div>
      <h1 className="text-2xl font-bold text-slate-800">심플 복약 알림</h1>
    </header>
  );
};

export default Header;
