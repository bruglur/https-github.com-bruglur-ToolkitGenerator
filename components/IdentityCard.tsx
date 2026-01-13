
import React from 'react';

interface IdentityCardProps {
  title: string;
  value: string;
  onCopy: () => void;
  colorClass: string;
}

const IdentityCard: React.FC<IdentityCardProps> = ({ title, value, onCopy, colorClass }) => {
  return (
    <div className={`p-4 rounded-2xl border ${colorClass} bg-white shadow-sm flex flex-col justify-between transition-all hover:shadow-md`}>
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{title}</h3>
          <p className="text-lg font-mono font-bold text-gray-900 break-all leading-tight">{value}</p>
        </div>
        <button 
          onClick={onCopy}
          className="shrink-0 p-2 bg-gray-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all active:scale-90"
          title="Copia"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default IdentityCard;
