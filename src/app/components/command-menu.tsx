'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users, Shield, FileText, ArrowRight, X, Command } from 'lucide-react';

// Mock searchable index
const SEARCHABLE_ITEMS = [
  { id: '1', title: 'Jean Dupont', subtitle: 'Client Particulier • jean.dupont@gmail.com', category: 'crm', path: '/backoffice' },
  { id: '2', title: 'Acme Corporation', subtitle: 'Client Entreprise • contact@acme.com', category: 'crm', path: '/backoffice' },
  { id: '3', title: 'Sophie Lemoine', subtitle: 'Client Courtier • Portefeuille Sophie', category: 'crm', path: '/courtier' },
  { id: '4', title: 'Formule Auto Confort', subtitle: 'Contrat Actif • POL-AUTO-88219', category: 'contracts', path: '/assure' },
  { id: '5', title: 'Multirisque Habitation Essentiel', subtitle: 'Contrat Actif • POL-MRH-99238', category: 'contracts', path: '/assure' },
  { id: '6', title: 'Accident parking (portière enfoncée)', subtitle: 'Sinistre Validé • S-7721', category: 'claims', path: '/assure' },
  { id: '7', title: 'Dégât des eaux (salle de bain)', subtitle: 'Sinistre Déclaré • S-8910', category: 'claims', path: '/assure' },
  { id: '8', title: 'Aller au Backoffice Compagnie', subtitle: 'Navigation • Console d\'administration', category: 'navigation', path: '/backoffice' },
  { id: '9', title: 'Aller au Portail Assuré', subtitle: 'Navigation • Espace client', category: 'navigation', path: '/assure' },
  { id: '10', title: 'Aller au Portail Courtier', subtitle: 'Navigation • Espace distributeur', category: 'navigation', path: '/courtier' }
];

export function CommandMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  // Listen to keyboard shortcut Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelect = (path: string) => {
    router.push(path);
    setIsOpen(false);
    setQuery('');
  };

  if (!isOpen) {
    // Small float button reminder in corner
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-[#0A2540] text-white px-3.5 py-2 rounded-full shadow-lg hover:bg-[#0d3053] active:scale-[0.98] transition-all text-xs font-semibold flex items-center gap-2 border border-slate-700/30"
      >
        <Command className="w-3.5 h-3.5 text-[#00D4B2]" />
        <span>Recherche globale</span>
        <kbd className="bg-slate-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono">Ctrl+K</kbd>
      </button>
    );
  }

  const filteredItems = SEARCHABLE_ITEMS.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-xs pt-[15vh]">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[50vh]">
        {/* Search input header */}
        <div className="relative border-b border-slate-100 flex items-center px-4 py-3">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input 
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher clients, contrats, sinistres, pages..."
            className="flex-1 text-sm text-[#0A2540] placeholder:text-slate-400 focus:outline-none"
          />
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results list */}
        <div className="flex-1 overflow-y-auto p-2">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item.path)}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-xl flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm">
                    {item.category === 'crm' && <Users className="w-4 h-4 text-blue-500" />}
                    {item.category === 'contracts' && <FileText className="w-4 h-4 text-indigo-500" />}
                    {item.category === 'claims' && <Shield className="w-4 h-4 text-red-500" />}
                    {item.category === 'navigation' && <Command className="w-4 h-4 text-[#00D4B2]" />}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#0A2540]">{item.title}</h5>
                    <p className="text-xs text-slate-400 font-medium">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </button>
            ))
          ) : (
            <div className="py-8 text-center text-slate-400 font-semibold text-xs">
              Aucun résultat pour &quot;{query}&quot;
            </div>
          )}
        </div>

        {/* Command help footer */}
        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
          <span>Taper ↑↓ pour naviguer, Entrée pour sélectionner</span>
          <span>Échap pour fermer</span>
        </div>
      </div>
    </div>
  );
}
