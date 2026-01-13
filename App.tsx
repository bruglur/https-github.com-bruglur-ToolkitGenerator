
import React, { useState, useMemo } from 'react';
import { Gender, UserData, ValidationResult } from './types';
import { ALL_COMUNI, BelfioreEntry } from './constants';
import { generateCF, generatePIVA, generateIBAN, validateCF, validatePIVA, validateIBAN, generateRandomUserData } from './services/identityService';
import IdentityCard from './components/IdentityCard';

const App: React.FC = () => {
  const [comuneSearch, setComuneSearch] = useState('');
  const [isComuneDropdownOpen, setIsComuneDropdownOpen] = useState(false);
  
  const [formData, setFormData] = useState<UserData>({
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: Gender.MALE,
    birthPlace: '',
    belfioreCode: ''
  });
  
  const [results, setResults] = useState<{ cf?: string; piva?: string; iban?: string }>({});
  const [validatorInput, setValidatorInput] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'generate' | 'validate'>('generate');
  const [copied, setCopied] = useState<string | null>(null);

  const filteredComuni = useMemo(() => {
    const search = comuneSearch.toLowerCase().trim();
    if (search.length < 2) return []; 
    return ALL_COMUNI
      .filter(c => c.city.toLowerCase().includes(search))
      .slice(0, 15);
  }, [comuneSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const selectComune = (comune: BelfioreEntry) => {
    setFormData(prev => ({ 
      ...prev, 
      birthPlace: comune.city, 
      belfioreCode: comune.code 
    }));
    setComuneSearch(comune.city);
    setIsComuneDropdownOpen(false);
  };

  const handleGenerateAll = () => {
    let newResults: { cf?: string; piva?: string; iban?: string } = { 
      piva: generatePIVA(),
      iban: generateIBAN()
    };
    
    if (formData.firstName && formData.lastName && formData.birthDate && formData.belfioreCode) {
      newResults.cf = generateCF(formData);
    }
    
    setResults(newResults);
  };

  const handleRandom = () => {
    const randomData = generateRandomUserData(ALL_COMUNI);
    setFormData(randomData);
    setComuneSearch(randomData.birthPlace);
    setResults({
      cf: generateCF(randomData),
      piva: generatePIVA(),
      iban: generateIBAN()
    });
  };

  const handleValidate = () => {
    const cleaned = validatorInput.trim().toUpperCase().replace(/\s/g, '');
    if (cleaned.length === 16) setValidationResult(validateCF(cleaned));
    else if (cleaned.length === 11) setValidationResult(validatePIVA(cleaned));
    else if (cleaned.startsWith('IT') && cleaned.length === 27) setValidationResult(validateIBAN(cleaned));
    else setValidationResult({ isValid: false, message: 'Inserisci 16 caratteri (CF), 11 (P.IVA) o 27 (IBAN IT).' });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const ResultPlaceholder = ({ title, icon }: { title: string; icon: React.ReactNode }) => (
    <div className="p-5 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 flex items-center gap-4 min-h-[96px] opacity-60">
      <div className="p-3 bg-gray-100 rounded-xl text-gray-300">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{title}</h3>
        <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-12 bg-slate-50 text-slate-900 selection:bg-blue-100 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none italic">ITA Identity Toolkit</h1>
              <p className="text-[10px] uppercase font-bold text-blue-600 tracking-widest mt-1">Strumenti Fiscali Italiani</p>
            </div>
          </div>
          
          <nav className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setActiveTab('generate')} className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'generate' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Generatore</button>
            <button onClick={() => setActiveTab('validate')} className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'validate' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Validatore</button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        {activeTab === 'generate' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                     </div>
                     Inserimento Dati
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nome</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="es. Mario" className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Cognome</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="es. Rossi" className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Data di Nascita</label>
                    <input type="date" name="birthDate" value={formData.birthDate} onChange={handleInputChange} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Sesso</label>
                    <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 appearance-none bg-no-repeat bg-[right_1rem_center]">
                      <option value={Gender.MALE}>Maschio</option>
                      <option value={Gender.FEMALE}>Femmina</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2 relative">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Comune di Nascita</label>
                    <input 
                      type="text"
                      placeholder="Cerca comune..."
                      value={comuneSearch}
                      onChange={(e) => { setComuneSearch(e.target.value); setIsComuneDropdownOpen(true); }}
                      onFocus={() => setIsComuneDropdownOpen(true)}
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900"
                    />
                    
                    {isComuneDropdownOpen && filteredComuni.length > 0 && (
                      <div className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto ring-1 ring-black/5">
                        {filteredComuni.map(c => (
                          <button key={`${c.city}-${c.code}`} onClick={() => selectComune(c)} className="w-full text-left px-5 py-3 text-sm hover:bg-blue-50 transition-colors font-bold text-gray-700 flex justify-between items-center border-b border-gray-50 last:border-0">
                            <span>{c.city}</span>
                            <span className="text-blue-500 font-mono text-[10px]">{c.code}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button onClick={handleGenerateAll} className="bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-black transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                    Genera Codici
                  </button>
                  <button onClick={handleRandom} className="bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-emerald-700 transition-all active:scale-95 shadow-xl shadow-emerald-100 flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM5.884 6.607a1 1 0 01-1.414 0l-.707-.707a1 1 0 111.414-1.414l.707.707a1 1 0 010 1.414zm2.12 10.393a1 1 0 100-2 1 1 0 000 2zm5.884-1.414a1 1 0 010 1.414l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zm-2.12-10.393a1 1 0 100 2 1 1 0 000-2zm5.884 1.414a1 1 0 01-1.414 0l-.707-.707a1 1 0 111.414-1.414l.707.707a1 1 0 010 1.414zM13 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Dati Casuali
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="flex justify-between items-center px-1">
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  Risultati
                </h2>
                {copied && <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">COPIATO</span>}
              </div>
              
              <div className="space-y-4">
                {results.cf ? (
                  <IdentityCard 
                    title="Codice Fiscale" 
                    value={results.cf} 
                    onCopy={() => copyToClipboard(results.cf!, 'CF')} 
                    colorClass="border-blue-100 border-l-4 border-l-blue-600" 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 014 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>}
                  />
                ) : (
                  <ResultPlaceholder title="Codice Fiscale" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 014 0" /></svg>} />
                )}

                {results.piva ? (
                  <IdentityCard 
                    title="Partita IVA" 
                    value={results.piva} 
                    onCopy={() => copyToClipboard(results.piva!, 'P.IVA')} 
                    colorClass="border-indigo-100 border-l-4 border-l-indigo-600" 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                  />
                ) : (
                  <ResultPlaceholder title="Partita IVA" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" /></svg>} />
                )}

                {results.iban ? (
                  <IdentityCard 
                    title="IBAN Italiano" 
                    value={results.iban} 
                    onCopy={() => copyToClipboard(results.iban!, 'IBAN')} 
                    colorClass="border-emerald-100 border-l-4 border-l-emerald-600" 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V5a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                  />
                ) : (
                  <ResultPlaceholder title="IBAN Italiano" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1" /></svg>} />
                )}
                
                <p className="text-[10px] font-medium text-gray-400 text-center px-4 leading-relaxed italic">
                  I codici vengono aggiornati istantaneamente alla pressione del tasto genera.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto py-6">
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100">
              <div className="text-center mb-12">
                <h2 className="text-2xl font-black text-gray-900 mb-2">Validatore</h2>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em]">Supporta CF, P.IVA e IBAN (IT)</p>
              </div>
              
              <div className="space-y-8">
                <input 
                  type="text"
                  value={validatorInput}
                  onChange={(e) => { setValidatorInput(e.target.value); setValidationResult(null); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
                  placeholder="Incolla codice..."
                  className="w-full px-8 py-6 bg-gray-50 border-2 border-gray-100 rounded-3xl text-2xl font-mono font-bold tracking-[0.2em] focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500 focus:outline-none transition-all text-center text-gray-900"
                />
                
                <button onClick={handleValidate} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-blue-100 active:scale-95">Esegui Verifica</button>

                {validationResult && (
                  <div className={`p-6 rounded-[2rem] border-2 flex items-start gap-5 animate-in fade-in slide-in-from-bottom-4 ${validationResult.isValid ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
                    <div className={`p-3 rounded-2xl ${validationResult.isValid ? 'bg-emerald-500' : 'bg-red-500'} text-white shrink-0 shadow-lg`}>
                      {validationResult.isValid ? '✓' : '!'}
                    </div>
                    <div className="py-1">
                      <h4 className="font-black text-[11px] uppercase tracking-widest mb-1 opacity-70">{validationResult.isValid ? 'Successo' : 'Errore'}</h4>
                      <p className="text-lg font-bold leading-tight">{validationResult.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-4 mt-16 text-center">
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-6"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 italic">Strumento di Utilità • Non sostituisce i canali ufficiali • Version 2.2</p>
      </footer>
    </div>
  );
};

export default App;
