'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Shield, CheckCircle, CreditCard as PaymentIcon, 
  Plus, X, UploadCloud, ChevronRight, FileText, MessageSquare, User
} from 'lucide-react';
import { apiRequest } from '../utils/api';

// Mock Initial Client Data
const CONTRACTS = [
  { id: 'C-0982', type: 'AUTO', name: 'Formule Auto Confort', premium: '45.90 €/mois', status: 'ACTIVE', startDate: '01/01/2025', policyNumber: 'POL-AUTO-88219' },
  { id: 'C-1092', type: 'HABITATION', name: 'Multirisque Habitation Essentiel', premium: '22.10 €/mois', status: 'ACTIVE', startDate: '15/03/2025', policyNumber: 'POL-MRH-99238' }
];

const INITIAL_CLAIMS = [
  { id: 'S-7721', type: 'AUTO', description: 'Accident parking (portière enfoncée)', status: 'VALIDATED', date: '12/04/2026', reserveAmount: '850 €' },
  { id: 'S-8910', type: 'HABITATION', description: 'Dégât des eaux (salle de bain)', status: 'DECLARED', date: '02/06/2026', reserveAmount: 'En cours' }
];

const BILLS = [
  { id: 'INV-2026-05', period: 'Mai 2026', amount: 68.00, status: 'PAID' },
  { id: 'INV-2026-06', period: 'Juin 2026', amount: 68.00, status: 'UNPAID' }
];

const INITIAL_DOCUMENTS = [
  { id: 'DOC-1', name: 'Conditions particulieres AUTO-CONFORT.pdf', category: 'Contrat', status: 'Disponible', date: '01/01/2025' },
  { id: 'DOC-2', name: 'Quittance Juin 2026.pdf', category: 'Paiement', status: 'Disponible', date: '05/06/2026' },
  { id: 'DOC-3', name: 'Mandat SEPA signe.pdf', category: 'KYC', status: 'Signe', date: '15/03/2025' },
];

export default function InsuredPortal() {
  const [activeSubTab, setActiveSubTab] = useState<'contracts' | 'claims' | 'billing' | 'documents' | 'messages' | 'profile'>('contracts');
  const [contracts, setContracts] = useState(CONTRACTS);
  const [claims, setClaims] = useState(INITIAL_CLAIMS);
  const [bills, setBills] = useState(BILLS);
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([
    { id: 'MSG-1', from: 'Gestionnaire OKAYO', body: 'Votre sinistre S-8910 est en cours de qualification.', date: '05/06/2026' }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [profileCity, setProfileCity] = useState('Paris');
  const [profilePhone, setProfilePhone] = useState('06 12 34 56 78');

  const fetchInsuredData = async () => {
    setLoading(true);
    try {
      const [contractsResult, claimsResult, invoicesResult, documentsResult] = await Promise.allSettled([
        apiRequest('contracts', '/contracts'),
        apiRequest('claims', '/claims'),
        apiRequest('billing', '/billing/invoices'),
        apiRequest('documents', '/documents?customerId=1')
      ]);
      const contractsRes = contractsResult.status === 'fulfilled' ? contractsResult.value : [];
      const claimsRes = claimsResult.status === 'fulfilled' ? claimsResult.value : [];
      const invoicesRes = invoicesResult.status === 'fulfilled' ? invoicesResult.value : [];
      const documentsRes = documentsResult.status === 'fulfilled' ? documentsResult.value : [];

      setContracts((contractsRes || []).filter((contract: any) => contract.customerId === '1').map((contract: any) => ({
        id: contract.id,
        type: contract.product?.type || 'AUTO',
        name: contract.product?.name || 'Contrat assurance',
        premium: `${(contract.premiums?.[0]?.grossAmount ? contract.premiums[0].grossAmount / 12 : 45.9).toFixed(2)} EUR/mois`,
        status: contract.status,
        startDate: new Date(contract.startDate).toLocaleDateString('fr-FR'),
        policyNumber: contract.policyNumber
      })));

      setClaims((claimsRes || []).filter((claim: any) => claim.customerId === '1').map((claim: any) => ({
        id: claim.claimNumber,
        backendId: claim.id,
        type: claim.contract?.product?.type || 'AUTO',
        description: claim.description,
        status: claim.status,
        date: new Date(claim.declarationDate || claim.eventDate).toLocaleDateString('fr-FR'),
        reserveAmount: claim.reserves?.length ? `${claim.reserves.reduce((sum: number, reserve: any) => sum + reserve.amount, 0)} EUR` : 'En cours'
      })));

      setBills((invoicesRes || []).filter((invoice: any) => invoice.customerId === '1').map((invoice: any) => ({
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        period: invoice.invoiceNumber || new Date(invoice.dueDate).toLocaleDateString('fr-FR'),
        amount: invoice.amount,
        status: invoice.status === 'PAID' ? 'PAID' : 'UNPAID'
      })));

      setDocuments((documentsRes || []).map((doc: any) => ({
        id: doc.id,
        name: doc.name,
        category: doc.fileType || 'Document',
        status: 'Disponible',
        date: new Date(doc.createdAt || Date.now()).toLocaleDateString('fr-FR')
      })));
    } catch (error) {
      console.error('Unexpected insured portal loading failure:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsuredData();
  }, []);
  
  // Interactive states
  const [selectedGarantieContract, setSelectedGarantieContract] = useState<any>(null);
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([]);

  // Interactive Claim Declaration Wizard
  const [isClaimWizardOpen, setIsClaimWizardOpen] = useState(false);
  const [claimType, setClaimType] = useState<'AUTO' | 'HABITATION'>('AUTO');
  const [claimDesc, setClaimDesc] = useState('');
  const [claimDate, setClaimDate] = useState('2026-06-05');

  // Interactive Payment Wizard
  const [payingBillId, setPayingBillId] = useState<string | null>(null);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState('');

  // Handle claim declaration
  const handleDeclareClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimDesc) return;

    try {
      await apiRequest('claims', '/claims', {
        method: 'POST',
        body: JSON.stringify({
          contractId: claimType === 'HABITATION' ? 'c2' : 'c1',
          customerId: '1',
          claimNumber: `S-${Math.floor(1000 + Math.random() * 9000)}`,
          eventDate: claimDate,
          description: claimDesc
        })
      });
      setClaimDesc('');
      setUploadedFileNames([]);
      setIsClaimWizardOpen(false);
      await fetchInsuredData();
    } catch (error) {
      console.error('Failed to declare claim:', error);
    }
  };

  // Handle billing payment
  const handlePayBill = (billId: string) => {
    setPayingBillId(billId);
    setIsPaymentSuccess(false);
  };

  const executePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber) return;

    try {
      const bill = bills.find((item: any) => item.id === payingBillId);
      await apiRequest('payments', '/payments/charge', {
        method: 'POST',
        body: JSON.stringify({
          invoiceId: payingBillId,
          customerId: '1',
          amount: bill?.amount || 68,
          paymentMethod: 'CB'
        })
      });
      setBills(bills.map(b => b.id === payingBillId ? { ...b, status: 'PAID' } : b));
      setIsPaymentSuccess(true);
      setTimeout(() => {
        setPayingBillId(null);
        setIsPaymentSuccess(false);
        setCardNumber('');
      }, 1500);
    } catch (error) {
      console.error('Failed to execute payment:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* HEADER NAVBAR */}
      <header className="h-16 border-b border-slate-200/60 bg-white px-8 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0A2540] text-white">
            <Shield className="w-4.5 h-4.5 text-[#00D4B2]" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-[#0A2540]">INSURE<span className="text-[#00D4B2]">FLOW</span></span>
            <p className="text-[9px] font-bold text-slate-400 tracking-wider">ESPACE ASSURÉ</p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto">
          {[
            { id: 'contracts', label: 'Contrats' },
            { id: 'claims', label: 'Sinistres' },
            { id: 'billing', label: 'Paiements' },
            { id: 'documents', label: 'Documents' },
            { id: 'messages', label: 'Messagerie' },
            { id: 'profile', label: 'Profil' },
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
        
        {/* User Welcome Widget */}
        <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-black text-[#0A2540]">Bonjour, Jean Dupont</h2>
            <p className="text-sm text-slate-400 font-semibold mt-1">N° Client : ACC-19028 • Statut Profil : KYC Validé</p>
          </div>
          <button 
            onClick={() => setIsClaimWizardOpen(true)}
            className="px-4 py-2 bg-[#0A2540] text-[#00D4B2] hover:bg-[#0d3053] text-xs font-black rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Déclarer un Sinistre
          </button>
        </div>

        {/* TAB 1: MY CONTRACTS */}
        {activeSubTab === 'contracts' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#0A2540]">Mes Contrats Actifs</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loading ? (
                <div className="col-span-full p-8 bg-white rounded-2xl border border-slate-100 text-center text-sm font-semibold text-slate-400">
                  Chargement des contrats...
                </div>
              ) : contracts.map(contract => (
                <div key={contract.id} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0A2540] uppercase tracking-wider bg-slate-50 border px-2 py-0.5 rounded-md">
                      {contract.type}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      {contract.status === 'ACTIVE' ? 'Actif' : contract.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-[#0A2540]">{contract.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">Réf : {contract.policyNumber} • Souscrit le {contract.startDate}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Cotisation</span>
                      <span className="text-sm font-black text-[#0A2540]">{contract.premium}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedGarantieContract(contract)}
                      className="inline-flex items-center text-xs font-bold text-[#0A2540] hover:text-[#00D4B2] gap-0.5"
                    >
                      Détail des garanties <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MY CLAIMS */}
        {activeSubTab === 'claims' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#0A2540]">Historique de mes Sinistres</h3>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
              {claims.map(claim => (
                <div key={claim.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0A2540] uppercase tracking-wider bg-slate-50 px-2 py-0.5 border rounded-md">
                        {claim.type}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">Réf : {claim.id} • Déclaré le {claim.date}</span>
                    </div>
                    <p className="text-sm font-bold text-[#0A2540]">{claim.description}</p>
                  </div>

                  <div className="flex items-center gap-6 justify-between md:justify-end">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Provision</span>
                      <span className="text-xs font-bold text-slate-600">{claim.reserveAmount}</span>
                    </div>

                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      claim.status === 'VALIDATED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {claim.status === 'VALIDATED' ? 'Instruction validée' : 'En cours de traitement'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BILLING & PAYMENTS */}
        {activeSubTab === 'billing' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#0A2540]">Mes Factures & Cotisations</h3>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
              {bills.map(bill => (
                <div key={bill.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-[#0A2540]">{bill.period}</h4>
                    <p className="text-xs text-slate-400 font-semibold">Facture N° {bill.id} • Échéance 5 de chaque mois</p>
                  </div>

                  <div className="flex items-center gap-6 justify-between md:justify-end">
                    <span className="text-sm font-black text-[#0A2540]">{bill.amount.toFixed(2)} €</span>
                    
                    {bill.status === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100">
                        <CheckCircle className="w-3.5 h-3.5" /> Payé
                      </span>
                    ) : (
                      <button 
                        onClick={() => handlePayBill(bill.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00D4B2] text-[#0A2540] hover:bg-[#00bda0] text-xs font-bold active:scale-[0.98] transition-all"
                      >
                        <PaymentIcon className="w-4 h-4" /> Payer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'documents' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0A2540]">Mes Documents</h3>
              <button
                onClick={async () => {
                  try {
                    await apiRequest('documents', '/documents/upload', { method: 'POST', body: JSON.stringify({ customerId: '1' }) });
                    await fetchInsuredData();
                  } catch (error) {
                    console.error('Failed to upload insured document:', error);
                    setDocuments([{ id: `DOC-${Date.now()}`, name: `justificatif_${Date.now().toString().slice(-4)}.pdf`, category: 'Justificatif', status: 'Depose', date: new Date().toLocaleDateString('fr-FR') }, ...documents]);
                  }
                }}
                className="px-3 py-1.5 bg-[#0A2540] text-white text-xs font-bold rounded-lg flex items-center gap-1.5"
              >
                <UploadCloud className="w-4 h-4" /> Ajouter
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
              {documents.map((doc) => (
                <div key={doc.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-[#0A2540]">{doc.name}</h4>
                      <p className="text-xs text-slate-500">{doc.category} - {doc.date}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full">{doc.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'messages' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#0A2540]">Messagerie Securisee</h3>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
              {messages.map((message) => (
                <div key={message.id} className="p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                    <MessageSquare className="w-4 h-4" /> {message.from} - {message.date}
                  </div>
                  <p className="text-sm font-semibold text-[#0A2540] mt-2">{message.body}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!newMessage.trim()) return;
                setMessages([{ id: `MSG-${Date.now()}`, from: 'Jean Dupont', body: newMessage, date: new Date().toLocaleDateString('fr-FR') }, ...messages]);
                setNewMessage('');
              }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3"
            >
              <textarea
                value={newMessage}
                onChange={(event) => setNewMessage(event.target.value)}
                placeholder="Ecrire au gestionnaire..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
                rows={3}
              />
              <button className="px-4 py-2 bg-[#0A2540] text-white text-xs font-bold rounded-lg">Envoyer</button>
            </form>
          </div>
        )}

        {activeSubTab === 'profile' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#0A2540]">Profil & KYC</h3>
            <form className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <User className="w-5 h-5 text-[#00D4B2]" />
                <div>
                  <h4 className="text-sm font-bold text-[#0A2540]">Jean Dupont</h4>
                  <p className="text-xs text-slate-400">KYC valide - ACC-19028</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Telephone</label>
                  <input value={profilePhone} onChange={(event) => setProfilePhone(event.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ville</label>
                  <input value={profileCity} onChange={(event) => setProfileCity(event.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                </div>
              </div>
              <button type="button" className="px-4 py-2 bg-[#0A2540] text-white text-xs font-bold rounded-lg">
                Enregistrer les modifications
              </button>
            </form>
          </div>
        )}
      </main>

      {/* DETAILED CLAIM DECLARATION MODAL SHEET */}
      {isClaimWizardOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Déclaration de Sinistre</h3>
                <button 
                  onClick={() => setIsClaimWizardOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleDeclareClaim} className="space-y-6 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type de Risque</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      type="button"
                      onClick={() => setClaimType('AUTO')}
                      className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center ${claimType === 'AUTO' ? 'bg-[#0A2540] text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      Automobile
                    </button>
                    <button 
                      type="button"
                      onClick={() => setClaimType('HABITATION')}
                      className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center ${claimType === 'HABITATION' ? 'bg-[#0A2540] text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      Habitation
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date du Sinistre</label>
                  <input 
                    type="date" 
                    required
                    value={claimDate}
                    onChange={(e) => setClaimDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description des circonstances</label>
                  <textarea 
                    required
                    rows={4}
                    value={claimDesc}
                    onChange={(e) => setClaimDesc(e.target.value)}
                    placeholder="Veuillez décrire brièvement les circonstances de l'accident ou du dégât..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Photos & Constat (optionnel)</label>
                  <div 
                    onClick={() => setUploadedFileNames([...uploadedFileNames, `constat_${claimType.toLowerCase()}_${Date.now().toString().slice(-4)}.pdf`])}
                    className="border border-dashed border-slate-200 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <span className="text-xs font-bold text-[#0A2540]">Faire glisser ou choisir des fichiers</span>
                    <span className="block text-[10px] text-slate-400 mt-1">PDF, PNG, JPG jusqu&apos;&agrave; 10MB</span>
                  </div>
                  {uploadedFileNames.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {uploadedFileNames.map((name, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs bg-slate-50 border px-3 py-1.5 rounded-lg">
                          <span className="font-semibold text-slate-600 truncate">{name}</span>
                          <span className="text-[10px] text-emerald-600 font-bold">Téléversé</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                >
                  Soumettre la Déclaration
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * La soumission du sinistre lance un workflow de qualification automatique avec calcul de score de risque.
            </div>
          </div>
        </div>
      )}

      {/* STRIPE PAYMENT SIMULATION PANEL */}
      {payingBillId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="w-[400px] bg-white rounded-2xl shadow-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-sm font-black text-[#0A2540] flex items-center gap-1">
                <PaymentIcon className="w-4 h-4 text-[#00D4B2]" /> Paiement Cotisation
              </h3>
              <button 
                onClick={() => setPayingBillId(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isPaymentSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-[#0A2540]">Paiement Validé !</h4>
                <p className="text-xs text-slate-400">Merci. Votre quittance de cotisation est disponible dans votre GED.</p>
              </div>
            ) : (
              <form onSubmit={executePayment} className="space-y-4">
                <div className="p-3 bg-slate-50 border rounded-lg flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-slate-500">Montant à régler :</span>
                  <span className="text-base font-black text-[#0A2540]">68,00 €</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Numéro de Carte Bleue</label>
                  <input 
                    type="text" 
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4000 1234 5678 9010"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Expiration</label>
                    <input 
                      type="text" 
                      required
                      placeholder="MM/AA"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">CVV</label>
                    <input 
                      type="text" 
                      required
                      placeholder="123"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98]"
                >
                  Confirmer le paiement
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    {/* DETAILED GUARANTEES SIDEBAR DRAWER */}
      {selectedGarantieContract && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Détails des Garanties</h3>
                <button 
                  onClick={() => setSelectedGarantieContract(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 mt-6">
                <div className="p-4 bg-slate-50 border rounded-xl">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contrat</span>
                  <h4 className="text-sm font-bold text-[#0A2540]">{selectedGarantieContract.name}</h4>
                  <p className="text-xs text-slate-500">Réf : {selectedGarantieContract.policyNumber}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#0A2540] uppercase tracking-wider">Couvertures incluses :</h4>
                  {selectedGarantieContract.type === 'AUTO' ? (
                    <div className="space-y-2.5">
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Responsabilité Civile</span>
                        <span className="text-[11px] text-emerald-600">Garantie obligatoire couvrant les dommages causés aux tiers.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Dommages tous accidents</span>
                        <span className="text-[11px] text-emerald-600">Prise en charge de vos propres dommages matériels, franchise de 300 €.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Bris de glace</span>
                        <span className="text-[11px] text-emerald-600">Remplacement ou réparation de pare-brise sans franchise.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Assistance panne 0km</span>
                        <span className="text-[11px] text-emerald-600">Dépannage même en bas de chez vous, véhicule de remplacement inclus.</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Incendie & tempête</span>
                        <span className="text-[11px] text-emerald-600">Indemnisation en valeur à neuf de vos biens immobiliers.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Dégât des eaux</span>
                        <span className="text-[11px] text-emerald-600">Couverture des dommages matériels consécutifs aux fuites ou infiltrations.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Vol & Vandalisme</span>
                        <span className="text-[11px] text-emerald-600">Garantie des biens volés à l&apos;intérieur du logement avec effraction.</span>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-800">Responsabilité Civile Vie Privée</span>
                        <span className="text-[11px] text-emerald-600">Garantie obligatoire couvrant les dommages matériels et corporels du foyer.</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * Les plafonds d&apos;indemnisation sont indexés annuellement et disponibles dans vos conditions générales de vente (GED).
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
