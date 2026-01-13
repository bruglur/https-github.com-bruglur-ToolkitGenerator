
import React from 'react';

interface IdentityCardProps {
  title: string;
  value: string;
  onCopy: () => void;
  colorClass: string;
  icon?: React.ReactNode;
}

const IdentityCard: React.FC<IdentityCardProps> = ({ title, value, onCopy, colorClass, icon }) => {
  return (
    <div className={`p-5 rounded-2xl border ${colorClass} bg-white shadow-sm flex flex-col justify-between transition-all hover:shadow-md animate-in fade-in slide-in-from-right-2 duration-300`}>
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {icon && (
            <div className={`p-2.5 rounded-xl bg-gray-50 text-gray-600 mt-1`}>
              {icon}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5">{title}</h3>
            <p className="text-base font-mono font-bold text-gray-900 break-all leading-snug tracking-tighter uppercase">{value}</p>
          </div>
        </div>
        <button 
          onClick={onCopy}
          className="shrink-0 p-2.5 bg-gray-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all active:scale-90 shadow-sm"
          title="Copia"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default IdentityCard;
