
import React from 'react';

interface CardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, icon, children, className = '' }) => {
  return (
    <div className={`bg-white rounded-xl shadow-md overflow-hidden transform hover:scale-[1.02] transition-transform duration-300 ${className}`}>
      <div className="p-6">
        <div className="flex items-center mb-4">
          {icon && <div className="mr-3 text-blue-600">{icon}</div>}
          <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        </div>
        <div className="text-slate-600 space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Card;
