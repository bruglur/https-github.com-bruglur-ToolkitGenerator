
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
    } else {
      alert("Nota: I codici fiscali richiedono dati anagrafici completi. Verranno generati solo P.IVA e IBAN.");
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
    if (cleaned.length === 16) {
      setValidationResult(validateCF(cleaned));
    } else if (cleaned.length === 11) {
      setValidationResult(validatePIVA(cleaned));
    } else if (cleaned.startsWith('IT') && cleaned.length === 27) {
      setValidationResult(validateIBAN(cleaned));
    } else {
      setValidationResult({ isValid: false, message: 'Inserisci 16 caratteri (CF), 11 (P.IVA) o 27 (IBAN IT).' });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  // Helper per renderizzare i placeholder
  const ResultPlaceholder = ({ title }: { title: string }) => (
    <div className="p-4 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col justify-center min-h-[88px] opacity-60">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{title}</h3>
      <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
    </div>
  );

  return (
    <div className="min-h-screen pb-12 bg-slate-50 text-slate-900 selection:bg-blue-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none italic">ITA Identity Toolkit</h1>
              <p className="text-[10px] uppercase font-black text-blue-600 tracking-widest mt-1">Generazione & Validazione Locale</p>
            </div>
          </div>
          
          <nav className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setActiveTab('generate')} className={`flex-1 px-6 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'generate' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Generatore</button>
            <button onClick={() => setActiveTab('validate')} className={`flex-1 px-6 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'validate' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Validatore</button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        {activeTab === 'generate' ? (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="w-full lg:flex-1">
              <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-xl font-black text-gray-900">Dati Anagrafici</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Nome</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="es. Mario" className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Cognome</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="es. Rossi" className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Data di Nascita</label>
                    <input type="date" name="birthDate" value={formData.birthDate} onChange={handleInputChange} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 cursor-pointer" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Sesso</label>
                    <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 cursor-pointer appearance-none">
                      <option value={Gender.MALE}>Maschio</option>
                      <option value={Gender.FEMALE}>Femmina</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2 relative">
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Comune di Nascita</label>
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="Inizia a scrivere il nome del comune..."
                        value={comuneSearch}
                        onChange={(e) => {
                          setComuneSearch(e.target.value);
                          setIsComuneDropdownOpen(true);
                        }}
                        onFocus={() => setIsComuneDropdownOpen(true)}
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none font-bold text-gray-900 transition-all"
                      />
                    </div>
                    
                    {isComuneDropdownOpen && filteredComuni.length > 0 && (
                      <div className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl max-h-64 overflow-y-auto ring-1 ring-black/5">
                        {filteredComuni.map(c => (
                          <button
                            key={`${c.city}-${c.code}`}
                            onClick={() => selectComune(c)}
                            className="w-full text-left px-5 py-3.5 text-sm hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 font-bold text-gray-700 flex justify-between items-center"
                          >
                            <span>{c.city}</span>
                            <span className="bg-blue-100 text-blue-600 px-2.5 py-1 rounded-lg font-mono text-[10px] font-black">{c.code}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button onClick={handleGenerateAll} className="bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-black transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    Genera Codici
                  </button>
                  <button onClick={handleRandom} className="bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 active:scale-95 flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM5.884 6.607a1 1 0 01-1.414 0l-.707-.707a1 1 0 111.414-1.414l.707.707a1 1 0 010 1.414zm2.12 10.393a1 1 0 100-2 1 1 0 000 2zm5.884-1.414a1 1 0 010 1.414l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zm-2.12-10.393a1 1 0 100 2 1 1 0 000-2zm5.884 1.414a1 1 0 01-1.414 0l-.707-.707a1 1 0 111.414-1.414l.707.707a1 1 0 010 1.414zM13 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Genera Random
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-80 space-y-5 lg:sticky lg:top-24">
              <div className="flex justify-between items-center px-1">
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest">Risultati</h2>
                {copied && <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 animate-bounce">COPIATO</span>}
              </div>
              
              <div className="space-y-4">
                {results.cf ? (
                  <IdentityCard title="Codice Fiscale" value={results.cf} onCopy={() => copyToClipboard(results.cf!, 'CF')} colorClass="border-blue-100 ring-8 ring-blue-500/5" />
                ) : (
                  <ResultPlaceholder title="Codice Fiscale" />
                )}

                {results.piva ? (
                  <IdentityCard title="Partita IVA" value={results.piva} onCopy={() => copyToClipboard(results.piva!, 'P.IVA')} colorClass="border-indigo-100 ring-8 ring-indigo-500/5" />
                ) : (
                  <ResultPlaceholder title="Partita IVA" />
                )}

                {results.iban ? (
                  <IdentityCard title="IBAN Italiano" value={results.iban} onCopy={() => copyToClipboard(results.iban!, 'IBAN')} colorClass="border-emerald-100 ring-8 ring-emerald-500/5" />
                ) : (
                  <ResultPlaceholder title="IBAN Italiano" />
                )}

                {!results.cf && !results.piva && !results.iban && (
                  <div className="pt-4 text-center">
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-relaxed px-4">
                      I codici appariranno qui dopo la generazione
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto py-6">
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-gray-100">
              <div className="text-center mb-12">
                <h2 className="text-2xl font-black text-gray-900 mb-2">Validatore Fiscale</h2>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em]">Controllo formale P.IVA, CF e IBAN</p>
              </div>
              
              <div className="space-y-8">
                <div className="group relative">
                  <input 
                    type="text"
                    value={validatorInput}
                    onChange={(e) => { setValidatorInput(e.target.value); setValidationResult(null); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
                    placeholder="Incolla qui il codice..."
                    className="w-full px-8 py-6 bg-gray-50 border-2 border-gray-100 rounded-3xl text-2xl font-mono font-bold tracking-[0.2em] focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500 focus:outline-none transition-all text-center text-gray-900"
                  />
                </div>
                
                <button onClick={handleValidate} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.3em] hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 active:scale-95">Esegui Controllo</button>

                {validationResult && (
                  <div className={`p-6 rounded-[2rem] border-2 flex items-start gap-5 animate-in fade-in slide-in-from-bottom-4 ${validationResult.isValid ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
                    <div className={`p-3 rounded-2xl ${validationResult.isValid ? 'bg-emerald-500' : 'bg-red-500'} text-white shrink-0 shadow-lg`}>
                      {validationResult.isValid ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      )}
                    </div>
                    <div className="py-1">
                      <h4 className="font-black text-[11px] uppercase tracking-widest mb-1 opacity-70">{validationResult.isValid ? 'Controllo Superato' : 'Anomalia Rilevata'}</h4>
                      <p className="text-lg font-bold leading-tight">{validationResult.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-4xl mx-auto px-4 mt-16 text-center">
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-6"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 italic">Strumento di Utilità Tecnica • Non sostituisce i canali ufficiali • Version 1.3</p>
      </footer>
    </div>
  );
};

export default App;
