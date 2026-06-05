'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Briefcase, Search, CreditCard, 
  Sparkles, ArrowUpRight, 
  X, Calculator, FileCheck, MapPin, User, FileText,
  ShieldAlert, UploadCloud, BarChart3
} from 'lucide-react';
import { apiRequest } from '../utils/api';

const OFFERS = [
  { id: '1', name: 'AUTO-CONFORT (Auto)', basePremium: 500, desc: 'Assurance Auto Individuelle classique.' },
  { id: '2', name: 'HOME-ESSENTIAL (Habitation)', basePremium: 220, desc: 'Garanties dégât des eaux, incendie et vol.' },
  { id: '3', name: 'PET-LOVE (Animaux)', basePremium: 120, desc: 'Couverture santé chiens et chats.' }
];

const BROKER_CLAIMS = [
  { id: 'S-8910', client: 'Jean Dupont', product: 'HOME-ESSENTIAL', status: 'PIECES_ATTENDUES', amount: 1240, sla: 'J+2' },
  { id: 'S-9042', client: 'Nadia Mercier', product: 'AUTO-CONFORT', status: 'EXPERT_ASSIGNE', amount: 3800, sla: 'J+5' },
  { id: 'S-9118', client: 'Garage Valence Pro', product: 'RC PRO', status: 'RECOURS_OUVERT', amount: 12500, sla: 'J+9' },
];

const BROKER_DOCUMENTS = [
  { id: 'DOC-77', name: 'Bordereau commissions Juin 2026', type: 'PDF', status: 'PRET', owner: 'Finance' },
  { id: 'DOC-82', name: 'Mandat SEPA Jean Dupont', type: 'PDF', status: 'SIGNE', owner: 'Souscription' },
  { id: 'DOC-93', name: 'Conditions AUTO-CONFORT v3.2', type: 'PDF', status: 'PUBLIE', owner: 'Produit' },
];

export default function BrokerPortal() {
  const [activeSubTab, setActiveSubTab] = useState<'portfolio' | 'quotes' | 'claims' | 'documents' | 'reporting' | 'commissions'>('portfolio');
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [brokerClaims, setBrokerClaims] = useState(BROKER_CLAIMS);
  const [brokerDocuments, setBrokerDocuments] = useState(BROKER_DOCUMENTS);
  
  // Search & Sheet states
  const [brokerSearchQuery, setBrokerSearchQuery] = useState('');
  const [selectedPortfolioClient, setSelectedPortfolioClient] = useState<any>(null);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [brokerNotice, setBrokerNotice] = useState('');

  // Interactive Devis / Quote Wizard
  const [isQuoteWizardOpen, setIsQuoteWizardOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('1');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAge, setClientAge] = useState(30);
  const [clientCity, setClientCity] = useState('Paris');
  const [calculatedQuote, setCalculatedQuote] = useState<any | null>(null);

  // Address endorsement (Avenant modification d'adresse)
  const [isAddressEndorsementOpen, setIsAddressEndorsementOpen] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostalCode, setNewPostalCode] = useState('');
  const [newCountry, setNewCountry] = useState('France');

  // Load portfolio from live contracts API
  const fetchPortfolio = async () => {
    setLoading(true);
    try {
      const [res, claimsRes, documentsRes] = await Promise.all([
        apiRequest('contracts', '/contracts'),
        apiRequest('claims', '/claims'),
        apiRequest('documents', '/documents')
      ]);
      setPortfolio(res);
      setBrokerClaims((claimsRes || []).map((claim: any) => ({
        id: claim.claimNumber,
        client: claim.customer?.contacts?.[0] ? `${claim.customer.contacts[0].firstName} ${claim.customer.contacts[0].lastName}` : claim.customerId,
        product: claim.contract?.product?.name || 'Contrat',
        status: claim.status,
        amount: claim.reserves?.reduce((sum: number, reserve: any) => sum + reserve.amount, 0) || 0,
        sla: 'SLA actif'
      })));
      setBrokerDocuments((documentsRes || []).map((doc: any) => ({
        id: doc.id,
        name: doc.name,
        type: doc.fileType || 'Document',
        status: 'DISPONIBLE',
        owner: doc.customer?.contacts?.[0]?.email || doc.customerId || 'GED'
      })));
    } catch (e) {
      console.error('Failed to fetch broker portfolio:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  // Filter portfolio
  const filteredPortfolio = portfolio.filter(contract => {
    const contact = contract.customer?.contacts?.[0];
    const clientName = contact ? `${contact.firstName} ${contact.lastName}` : 'Inconnu';
    const email = contact?.email || '';
    const productName = contract.product?.name || '';

    return clientName.toLowerCase().includes(brokerSearchQuery.toLowerCase()) ||
           email.toLowerCase().includes(brokerSearchQuery.toLowerCase()) ||
           productName.toLowerCase().includes(brokerSearchQuery.toLowerCase()) ||
           contract.policyNumber.toLowerCase().includes(brokerSearchQuery.toLowerCase());
  });

  // Handle Download bordereau
  const handleDownloadBordereau = () => {
    setDownloadMessage('Génération du PDF...');
    setTimeout(() => {
      setDownloadMessage('Bordereau de commissionnement Juin 2026 téléchargé avec succès !');
      setTimeout(() => setDownloadMessage(''), 3000);
    }, 1000);
  };

  // Handle Quote Calculation via Rules Engine in Contracts API
  const handleCalculateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail) return;

    try {
      const res = await apiRequest('contracts', '/contracts/quotes', {
        method: 'POST',
        body: JSON.stringify({
          productId: selectedProduct,
          customerId: '1', // dummy for scoring
          age: clientAge,
          city: clientCity
        })
      });
      setCalculatedQuote({
        premium: res.monthlyPremium,
        commission: res.commission,
        isApproved: true
      });
    } catch (error) {
      console.error('Failed to calculate quote:', error);
      // Fallback
      const offer = OFFERS.find(o => o.id === selectedProduct);
      let finalPremium = offer ? offer.basePremium : 500;
      if (clientAge < 25) finalPremium += 100;
      if (clientCity.toLowerCase() === 'paris') finalPremium += 50;
      const calculatedComm = finalPremium * 0.10;
      setCalculatedQuote({
        premium: parseFloat((finalPremium / 12).toFixed(2)),
        commission: parseFloat((calculatedComm / 12).toFixed(2)),
        isApproved: true
      });
    }
  };

  // Convert Devis to Contract in backend
  const handleEmitContract = async () => {
    if (!calculatedQuote) return;

    try {
      // 1. Create client in CRM first
      const customerRes = await apiRequest('crm', '/customers', {
        method: 'POST',
        body: JSON.stringify({
          type: 'INDIVIDUAL',
          name: clientName,
          email: clientEmail,
          city: clientCity,
          phone: '06 00 00 00 00'
        })
      });

      // 2. Emit policy
      const policyNumber = `POL-${Math.floor(10000 + Math.random() * 90000)}`;
      await apiRequest('contracts', '/contracts/emit', {
        method: 'POST',
        body: JSON.stringify({
          customerId: customerRes.id,
          productId: selectedProduct,
          brokerId: 'broker-1',
          policyNumber: policyNumber,
          monthlyPremium: calculatedQuote.premium,
          startDate: new Date().toISOString().split('T')[0]
        })
      });

      // 3. Reset Quote wizard
      setIsQuoteWizardOpen(false);
      setCalculatedQuote(null);
      setClientName('');
      setClientEmail('');
      setActiveSubTab('portfolio');
      await fetchPortfolio();
    } catch (error) {
      console.error('Failed to emit contract:', error);
    }
  };

  // Submit address endorsement (Modification d'adresse)
  const handleAddressEndorsementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPortfolioClient) return;
    try {
      // Update customer address in CRM API
      await apiRequest('crm', `/customers/${selectedPortfolioClient.customerId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          street: newStreet,
          city: newCity,
          postalCode: newPostalCode,
          country: newCountry
        })
      });

      setIsAddressEndorsementOpen(false);
      setSelectedPortfolioClient(null);
      await fetchPortfolio();
    } catch (error) {
      console.error('Failed to submit address endorsement:', error);
    }
  };

  // Open address endorsement panel
  const handleOpenAddressEndorsement = () => {
    if (!selectedPortfolioClient) return;
    const address = selectedPortfolioClient.customer?.addresses?.[0];
    setNewStreet(address?.street || 'Rue Principale');
    setNewCity(address?.city || 'Paris');
    setNewPostalCode(address?.postalCode || '75000');
    setNewCountry(address?.country || 'France');
    setIsAddressEndorsementOpen(true);
  };

  // Terminate Contract Action
  const handleTerminateContract = async (contractId: string) => {
    if (!confirm('Voulez-vous vraiment résilier ce contrat ?')) return;
    try {
      await apiRequest('contracts', `/contracts/${contractId}/terminate`, { method: 'POST' });
      setSelectedPortfolioClient(null);
      await fetchPortfolio();
    } catch (e) {
      console.error('Failed to terminate contract:', e);
    }
  };

  // Total Commissions Calculation
  const totalCommissions = portfolio.reduce((sum, contract) => {
    // Simulated monthly commission or computed
    return sum + 4.59;
  }, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* HEADER NAVBAR */}
      <header className="h-16 border-b border-slate-200/60 bg-white px-8 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#00D4B2] text-[#0A2540]">
            <Briefcase className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-[#0A2540]">INSURE<span className="text-[#00D4B2]">FLOW</span></span>
            <p className="text-[9px] font-bold text-slate-400 tracking-wider">ESPACE COURTIER PARTENAIRE</p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto">
          {[
            { id: 'portfolio', label: 'Portefeuille' },
            { id: 'quotes', label: 'Devis' },
            { id: 'claims', label: 'Sinistres' },
            { id: 'documents', label: 'Documents' },
            { id: 'reporting', label: 'Reporting' },
            { id: 'commissions', label: 'Commissions' },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveSubTab(item.id as typeof activeSubTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeSubTab === item.id ? 'bg-slate-100 text-[#0A2540]' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/" className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">
            Fermer l&apos;espace
          </Link>
        </div>
      </header>

      {/* CORE PORTAL VIEW */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-8 space-y-8">
        
        {/* Core KPIs cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Primes Mensuelles</span>
              <h3 className="text-2xl font-black text-[#0A2540] mt-1">
                {loading ? '...' : `${(portfolio.length * 45.90).toFixed(2)} €`}
              </h3>
            </div>
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +15.2% ce mois
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contrats Actifs</span>
              <h3 className="text-2xl font-black text-[#0A2540] mt-1">{loading ? '...' : portfolio.length}</h3>
            </div>
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +6 contrats
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Taux de Transfo</span>
              <h3 className="text-2xl font-black text-[#0A2540] mt-1">28.4%</h3>
            </div>
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +2.1%
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Commissions</span>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">
                {loading ? '...' : `${totalCommissions.toFixed(2)} €`}
              </h3>
            </div>
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> En attente de reversement
            </span>
          </div>
        </div>

        {/* Dynamic content */}
        {activeSubTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    value={brokerSearchQuery}
                    onChange={(e) => setBrokerSearchQuery(e.target.value)}
                    placeholder="Rechercher un client ou contrat..." 
                    className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>
              </div>

              <div className="flex justify-end w-full sm:w-auto">
                <button 
                  onClick={() => setIsQuoteWizardOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] text-[#00D4B2] hover:bg-[#0d3053] text-xs font-black active:scale-[0.98] transition-all shadow-sm"
                >
                  <Calculator className="w-4 h-4" /> Éditer un Devis Rapide
                </button>
              </div>
            </div>

            {/* Portfolio Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Produit Souscrit</th>
                      <th className="px-6 py-4 text-center">Prime Mensuelle</th>
                      <th className="px-6 py-4 text-center">Commissions / mois</th>
                      <th className="px-6 py-4">Statut</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                          Chargement du portefeuille...
                        </td>
                      </tr>
                    ) : filteredPortfolio.length > 0 ? (
                      filteredPortfolio.map(contract => {
                        const contact = contract.customer?.contacts?.[0];
                        const name = contact ? `${contact.firstName} ${contact.lastName}` : 'Inconnu';
                        const email = contact?.email || '';
                        const productName = contract.product?.name || 'Assurance';

                        return (
                          <tr key={contract.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-[#0A2540]">
                              <div>
                                {name}
                                <span className="block text-xs font-normal text-slate-400">{email}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-600">{productName}</td>
                            <td className="px-6 py-4 text-center font-bold text-[#0A2540]">45.90 €/mois</td>
                            <td className="px-6 py-4 text-center font-bold text-emerald-600">4.59 €/mois</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                contract.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                'bg-amber-50 text-amber-700 border-amber-100'
                              }`}>
                                {contract.status === 'ACTIVE' ? 'En vigueur' : contract.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => setSelectedPortfolioClient({
                                  id: contract.id,
                                  customerId: contract.customerId,
                                  name,
                                  email,
                                  product: productName,
                                  premium: '45.90 €/mois',
                                  commission: '4.59 €/mois',
                                  status: contract.status,
                                  customer: contract.customer
                                })}
                                className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2]"
                              >
                                Options
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                          Aucun contrat trouvé.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'quotes' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0A2540]">Devis & Souscription</h3>
                <p className="text-xs font-medium text-slate-400">Tarification, signature et emission de police depuis le portail courtier.</p>
              </div>
              <button 
                onClick={() => setIsQuoteWizardOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A2540] text-[#00D4B2] text-xs font-black"
              >
                <Calculator className="w-4 h-4" /> Nouveau devis
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {OFFERS.map((offer) => (
                <div key={offer.id} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#0A2540]">{offer.name}</span>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">Disponible</span>
                  </div>
                  <p className="text-xs text-slate-500">{offer.desc}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-xs font-black text-emerald-600">Base {offer.basePremium} EUR/an</span>
                    <button
                      onClick={() => {
                        setSelectedProduct(offer.id);
                        setIsQuoteWizardOpen(true);
                      }}
                      className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2]"
                    >
                      Tarifer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'claims' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0A2540]">Sinistres du Portefeuille</h3>
                <p className="text-xs font-medium text-slate-400">Suivi partenaire, pieces attendues et SLA de traitement.</p>
              </div>
              <ShieldAlert className="w-5 h-5 text-amber-500" />
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
              {brokerClaims.map((claim) => (
                <div key={claim.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs font-black text-[#0A2540]">{claim.id}</span>
                    <h4 className="text-sm font-bold text-[#0A2540] mt-1">{claim.client}</h4>
                    <p className="text-xs text-slate-500">{claim.product} - estimation {claim.amount.toLocaleString()} EUR</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-1 rounded-full">{claim.status}</span>
                    <span className="text-xs font-bold text-slate-400">{claim.sla}</span>
                    <button
                      onClick={() => setBrokerNotice(`Message envoye au gestionnaire pour ${claim.id}.`)}
                      className="text-xs font-bold text-[#0A2540]"
                    >
                      Contacter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'documents' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0A2540]">Documents & Bordereaux</h3>
                <p className="text-xs font-medium text-slate-400">GED courtier, pieces de souscription et justificatifs financiers.</p>
              </div>
              <button
                onClick={() => setBrokerNotice('Depot documentaire transmis a la GED compagnie.')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-bold text-[#0A2540]"
              >
                <UploadCloud className="w-4 h-4" /> Deposer
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {brokerDocuments.map((doc) => (
                <div key={doc.id} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
                  <FileText className="w-5 h-5 text-slate-400 mb-4" />
                  <h4 className="text-sm font-bold text-[#0A2540]">{doc.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">{doc.type} - {doc.owner}</p>
                  <span className="inline-flex mt-4 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-1 rounded-full">{doc.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'reporting' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                ['Production nette', '84 260 EUR', '+18%'],
                ['Devis signes', '31', '+6'],
                ['Taux conversion', '28,4%', '+2,1 pts'],
                ['SLA sinistres', '94%', 'stable'],
              ].map(([label, value, trend]) => (
                <div key={label} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
                  <span className="text-xs font-bold text-slate-400 uppercase">{label}</span>
                  <h3 className="text-2xl font-black text-[#0A2540] mt-2">{value}</h3>
                  <p className="text-[10px] font-bold text-emerald-600 mt-3">{trend}</p>
                </div>
              ))}
            </div>
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="w-5 h-5 text-[#00D4B2]" />
                <h3 className="text-lg font-bold text-[#0A2540]">Pilotage commercial</h3>
              </div>
              <p className="text-sm text-slate-500 font-medium">Vue consolidee des primes, commissions, devis, renouvellements et sinistres du portefeuille courtier.</p>
              <button onClick={() => setBrokerNotice('Export reporting courtier genere.')} className="mt-6 px-4 py-2 bg-[#0A2540] text-white text-xs font-bold rounded-lg">Exporter CSV</button>
            </div>
          </div>
        )}

        {/* TAB 2: COMMISSIONS REPORTING */}
        {activeSubTab === 'commissions' && (
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center py-16 space-y-4">
            <CreditCard className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-[#0A2540]">Bordereaux de Commissionnement</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Visualisez le détail de vos commissions calculées en temps réel par notre Rule Engine et téléchargez vos justificatifs de versement.
            </p>
            {downloadMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg max-w-md mx-auto">
                {downloadMessage}
              </div>
            )}
            <button 
              onClick={handleDownloadBordereau}
              className="px-4 py-2 bg-[#0A2540] text-white text-xs font-bold rounded-lg shadow-sm hover:bg-[#0d3053]"
            >
              Télécharger le dernier Bordereau
            </button>
          </div>
        )}

        {brokerNotice && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-[#0A2540] text-white text-xs font-bold shadow-lg border border-slate-700/30">
            {brokerNotice}
          </div>
        )}

      </main>

      {/* QUICK QUOTE DECLARATION SHEET */}
      {isQuoteWizardOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Édition de Devis Rapide</h3>
                <button 
                  onClick={() => setIsQuoteWizardOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!calculatedQuote ? (
                <form onSubmit={handleCalculateQuote} className="space-y-6 mt-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Produit cible</label>
                    <select 
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                    >
                      {OFFERS.map(o => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nom du Prospect</label>
                    <input 
                      type="text" 
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Jean Dupuis"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adresse email</label>
                    <input 
                      type="email" 
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="client@mail.fr"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Âge</label>
                      <input 
                        type="number" 
                        required
                        value={clientAge}
                        onChange={(e) => setClientAge(Number(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville</label>
                      <input 
                        type="text" 
                        required
                        value={clientCity}
                        onChange={(e) => setClientCity(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98]"
                  >
                    Calculer la Proposition
                  </button>
                </form>
              ) : (
                <div className="space-y-6 mt-6">
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-center space-y-2">
                    <Sparkles className="w-8 h-8 text-emerald-500 mx-auto" />
                    <h4 className="font-extrabold text-emerald-800">Tarification Accordée</h4>
                    <p className="text-xs text-emerald-600">Calcul du score de risque favorable. Proposition générée en 45ms.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">Prime Mensuelle :</span>
                      <span className="text-lg font-black text-[#0A2540]">{calculatedQuote.premium} €</span>
                    </div>

                    <div className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">Vos Commissions (10%) :</span>
                      <span className="text-sm font-black text-emerald-600">{calculatedQuote.commission} €/mois</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-6">
                    <button 
                      onClick={handleEmitContract}
                      className="w-full py-2.5 rounded-lg bg-[#0A2540] text-[#00D4B2] hover:bg-[#0d3053] text-xs font-black shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <FileCheck className="w-4 h-4" /> Émettre la Police & Signer
                    </button>
                    
                    <button 
                      onClick={() => setCalculatedQuote(null)}
                      className="w-full py-2.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold"
                    >
                      Modifier les critères
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * Les calculs de tarification sont immuables et valables 30 jours à compter de leur génération.
            </div>
          </div>
        </div>
      )}

      {/* QUICK CLIENT OPTIONS SHEET (Replaces resiliation confirmation and addresses alerts) */}
      {selectedPortfolioClient && !isAddressEndorsementOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Options du Contrat</h3>
                <button 
                  onClick={() => setSelectedPortfolioClient(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 mt-6">
                <div className="p-4 bg-slate-50 border rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assuré</span>
                  <h4 className="text-sm font-bold text-[#0A2540]">{selectedPortfolioClient.name}</h4>
                  <p className="text-xs text-slate-500">{selectedPortfolioClient.email}</p>
                </div>

                <div className="p-4 bg-slate-50 border rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Détails contrat</span>
                  <p className="text-xs font-semibold text-slate-700">Produit : {selectedPortfolioClient.product}</p>
                  <p className="text-xs text-slate-500">Prime : {selectedPortfolioClient.premium}</p>
                  <p className="text-xs text-slate-500">Commissions : {selectedPortfolioClient.commission}</p>
                  <p className="text-xs text-slate-500">
                    Statut : {selectedPortfolioClient.status === 'ACTIVE' ? 'En vigueur' : selectedPortfolioClient.status}
                  </p>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleOpenAddressEndorsement}
                    className="w-full py-2.5 rounded-lg border border-slate-200 text-[#0A2540] hover:bg-slate-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <MapPin className="w-4 h-4 text-emerald-500" /> Modifier l&apos;adresse (Avenant)
                  </button>

                  <button 
                    onClick={() => handleTerminateContract(selectedPortfolioClient.id)}
                    className="w-full py-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition-all"
                  >
                    Résilier le Contrat
                  </button>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * Toute modification contractuelle ou résiliation déclenche un événement sur l&apos;EventBus pour le module billing.
            </div>
          </div>
        </div>
      )}

      {/* ADDRESS ENDORSEMENT SHEET (Avenant de modification d'adresse) */}
      {isAddressEndorsementOpen && selectedPortfolioClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Créer un Avenant</span>
                  <h3 className="text-lg font-extrabold text-[#0A2540]">Modification d&apos;Adresse</h3>
                </div>
                <button 
                  onClick={() => setIsAddressEndorsementOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl mt-6 space-y-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <User className="w-4 h-4" />
                  <span className="text-xs font-bold">{selectedPortfolioClient.name}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs font-mono">{selectedPortfolioClient.id}</span>
                </div>
              </div>

              <form onSubmit={handleAddressEndorsementSubmit} className="space-y-5 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rue</label>
                  <input 
                    type="text" 
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville</label>
                    <input 
                      type="text" 
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Code Postal</label>
                    <input 
                      type="text" 
                      value={newPostalCode}
                      onChange={(e) => setNewPostalCode(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pays</label>
                  <input 
                    type="text" 
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] hover:bg-[#0d3053] text-[#00D4B2] text-xs font-black shadow-sm"
                >
                  Valider et Appliquer l&apos;Avenant
                </button>
              </form>
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * L&apos;avenant est historisé dans le registre d&apos;interactions et régénère les quittances si nécessaire.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
