'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Shield, Users, Briefcase, FileText, Search, CreditCard, 
  Sparkles, Settings, ArrowUpRight, ArrowDownRight, Clock, 
  Plus, Star, CheckCircle, AlertCircle, X, Sliders, Play,
  Calendar, User, Activity, FileDigit, ShieldAlert
} from 'lucide-react';
import { apiRequest } from '../utils/api';

type BackofficeTab =
  | 'crm'
  | 'products'
  | 'contracts'
  | 'claims'
  | 'accounting'
  | 'documents'
  | 'workflows'
  | 'reporting'
  | 'api'
  | 'admin'
  | 'audit'
  | 'ai';

const enterpriseModules: Record<Exclude<BackofficeTab, 'crm' | 'products' | 'contracts' | 'claims'>, {
  title: string;
  subtitle: string;
  metrics: Array<{ label: string; value: string; trend: string; tone: 'green' | 'blue' | 'amber' }>;
  rows: Array<{ name: string; owner: string; status: string; detail: string }>;
  actions: string[];
}> = {
  accounting: {
    title: 'Comptabilite technique et generale',
    subtitle: 'Quittancement, encaissements, commissions, taxes et exports Sage/SAP/Cegid.',
    metrics: [
      { label: 'Primes emises', value: '458 200 EUR', trend: '+8,4% mois', tone: 'green' },
      { label: 'Commissions dues', value: '38 640 EUR', trend: '12 courtiers', tone: 'blue' },
      { label: 'Ecritures a lettrer', value: '17', trend: 'priorite finance', tone: 'amber' },
    ],
    rows: [
      { name: 'Bordereau commissions Juin 2026', owner: 'broker-1', status: 'CALCULE', detail: 'Regle volume + bonus Paris appliquee' },
      { name: 'Export Sage VT-202606', owner: 'Compta generale', status: 'PRET', detail: '512000 / 411000 / taxes assurance' },
      { name: 'Rapprochement SEPA du jour', owner: 'Paiements', status: 'A_CONTROLER', detail: '3 rejets mandates a traiter' },
    ],
    actions: ['Calculer les commissions', 'Exporter Sage', 'Exporter SAP', 'Lettrer les paiements'],
  },
  documents: {
    title: 'GED, edictique et distribution',
    subtitle: 'Depot documentaire, OCR, versions, generation PDF et signature electronique.',
    metrics: [
      { label: 'Documents classes', value: '1 284', trend: 'OCR 92%', tone: 'green' },
      { label: 'Signatures en attente', value: '9', trend: 'SLA 24h', tone: 'amber' },
      { label: 'Modeles actifs', value: '32', trend: 'contrats, quittances', tone: 'blue' },
    ],
    rows: [
      { name: 'Conditions particulieres AUTO-CONFORT', owner: 'Edictique', status: 'PUBLIE', detail: 'Template v3.2 avec variables dynamiques' },
      { name: 'Justificatif domicile Jean Dupont', owner: 'OCR IA', status: 'EXTRAIT', detail: 'Adresse et date detectees automatiquement' },
      { name: 'Quittance Juin 2026', owner: 'Distribution', status: 'ENVOYE', detail: 'Email + depot portail assure' },
    ],
    actions: ['Televerser un document', 'Lancer OCR', 'Generer un courrier', 'Envoyer pour signature'],
  },
  workflows: {
    title: 'Workflows et automatisation',
    subtitle: 'Moteur BPMN pour validations, relances, controle fraude et orchestration metier.',
    metrics: [
      { label: 'Workflows actifs', value: '14', trend: '3 critiques', tone: 'blue' },
      { label: 'Taches SLA', value: '27', trend: '5 urgentes', tone: 'amber' },
      { label: 'Automatisations OK', value: '98,6%', trend: '24h', tone: 'green' },
    ],
    rows: [
      { name: 'Souscription contrat', owner: 'Contracts API', status: 'ACTIF', detail: 'Scoring > validation > signature > emission' },
      { name: 'Sinistre > 5 000 EUR', owner: 'Claims API', status: 'ACTIF', detail: 'Expertise puis validation manager' },
      { name: 'Relance impaye J+7', owner: 'Billing API', status: 'PLANIFIE', detail: 'Email, SMS, suspension si J+30' },
    ],
    actions: ['Ouvrir builder', 'Executer simulation', 'Publier version', 'Consulter traces'],
  },
  reporting: {
    title: 'Reporting et ODI',
    subtitle: 'Pilotage production, sinistres, rentabilite, datamart et exports CSV/Excel.',
    metrics: [
      { label: 'Loss ratio', value: '64,2%', trend: '-2,1 pts', tone: 'green' },
      { label: 'Combined ratio', value: '92,5%', trend: 'cible < 95%', tone: 'green' },
      { label: 'Exports planifies', value: '11', trend: 'BI & ODI', tone: 'blue' },
    ],
    rows: [
      { name: 'Dashboard production mensuelle', owner: 'Direction', status: 'A_JOUR', detail: 'Contrats, primes, transformation' },
      { name: 'Datamart sinistres', owner: 'Actuariat', status: 'SYNCHRO', detail: 'Frequence, gravite, reserves' },
      { name: 'ODI finance', owner: 'Controle gestion', status: 'PLANIFIE', detail: 'Extraction quotidienne 06:00' },
    ],
    actions: ['Exporter Excel', 'Programmer rapport', 'Ouvrir datamart', 'Partager dashboard'],
  },
  api: {
    title: 'API REST et interoperabilite',
    subtitle: 'Portail developpeur, webhooks, versioning, API keys et documentation OpenAPI.',
    metrics: [
      { label: 'Endpoints exposes', value: '46', trend: 'REST v1', tone: 'blue' },
      { label: 'Webhooks actifs', value: '8', trend: '99,9% delivres', tone: 'green' },
      { label: 'API keys', value: '12', trend: '2 a renouveler', tone: 'amber' },
    ],
    rows: [
      { name: 'ContractCreated', owner: 'EventBus', status: 'ACTIF', detail: 'Emission contrat vers billing et GED' },
      { name: 'ClaimOpened', owner: 'EventBus', status: 'ACTIF', detail: 'Qualification sinistre et notification partenaire' },
      { name: 'OpenAPI /api/openapi.json', owner: 'Developpeurs', status: 'PUBLIE', detail: 'Schemas CRM, contrats, sinistres, paiements' },
    ],
    actions: ['Voir OpenAPI', 'Creer API key', 'Tester webhook', 'Exporter Postman'],
  },
  admin: {
    title: 'Administration et securite',
    subtitle: 'Utilisateurs, roles, permissions, entites, MFA, SSO et cloisonnement multi-societes.',
    metrics: [
      { label: 'Utilisateurs', value: '84', trend: '7 roles', tone: 'blue' },
      { label: 'MFA active', value: '96%', trend: 'objectif 100%', tone: 'amber' },
      { label: 'Entites gerees', value: '5', trend: 'isolation OK', tone: 'green' },
    ],
    rows: [
      { name: 'Gestionnaire senior', owner: 'RBAC', status: 'VALIDE', detail: 'Contrats, sinistres, paiement sous seuil' },
      { name: 'Courtier partenaire', owner: 'RBAC', status: 'VALIDE', detail: 'Portefeuille cloisonne par brokerId' },
      { name: 'SSO Keycloak', owner: 'IAM', status: 'PRET', detail: 'JWT, OAuth2, groupes et roles' },
    ],
    actions: ['Inviter utilisateur', 'Modifier role', 'Forcer MFA', 'Configurer entite'],
  },
  audit: {
    title: 'Audit trail et conformite',
    subtitle: 'Historisation immuable des actions sensibles, journal RGPD et controle operationnel.',
    metrics: [
      { label: 'Evenements 24h', value: '612', trend: 'aucune anomalie', tone: 'green' },
      { label: 'Actions sensibles', value: '31', trend: 'revue requise', tone: 'amber' },
      { label: 'Retention', value: '10 ans', trend: 'RGPD', tone: 'blue' },
    ],
    rows: [
      { name: 'SUSPENDED POL-AUTO-88219', owner: 'admin@okayo', status: 'HORODATE', detail: 'Motif defaut de paiement, notification courtier' },
      { name: 'PAYMENT_ISSUED S-7721', owner: 'gestionnaire.sinistre', status: 'HORODATE', detail: 'Reglement sinistre avec piece justificative' },
      { name: 'KYC_APPROVED Jean Dupont', owner: 'conformite', status: 'HORODATE', detail: 'Controle identite et justificatif domicile' },
    ],
    actions: ['Exporter journal', 'Filtrer sensible', 'Verifier RGPD', 'Geler evenement'],
  },
  ai: {
    title: 'Assistant IA assurance',
    subtitle: 'Resume dossier, extraction documentaire, scoring fraude et aide a la decision.',
    metrics: [
      { label: 'Dossiers resumes', value: '143', trend: 'ce mois', tone: 'green' },
      { label: 'Alertes fraude', value: '6', trend: '2 critiques', tone: 'amber' },
      { label: 'Temps gagne', value: '38 h', trend: 'estimation', tone: 'blue' },
    ],
    rows: [
      { name: 'Resume sinistre S-8910', owner: 'Claims Copilot', status: 'PRET', detail: 'Chronologie, reserves, documents manquants' },
      { name: 'Extraction facture reparation', owner: 'OCR IA', status: 'EXTRAIT', detail: 'Montant, date, fournisseur, TVA' },
      { name: 'Suggestion garanties AUTO', owner: 'Underwriting IA', status: 'PROPOSE', detail: 'Upsell assistance 0km et bris de glace' },
    ],
    actions: ['Resumer dossier', 'Evaluer fraude', 'Extraire document', 'Rediger email'],
  },
};

function EnterpriseModuleView({
  moduleKey,
  module
}: {
  moduleKey: keyof typeof enterpriseModules;
  module: typeof enterpriseModules[keyof typeof enterpriseModules];
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activityLog, setActivityLog] = useState<string[]>([]);
  const [liveRows, setLiveRows] = useState(module.rows);
  const [isLoadingLiveRows, setIsLoadingLiveRows] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadLiveRows = async () => {
      setIsLoadingLiveRows(true);
      try {
        let rows = module.rows;
        if (moduleKey === 'documents') {
          const docs = await apiRequest('documents', '/documents');
          rows = docs.map((doc: any) => ({
            name: doc.name,
            owner: doc.customer?.contacts?.[0]?.email || doc.customerId || 'GED',
            status: doc.fileType || 'DOCUMENT',
            detail: `Taille ${Math.round((doc.size || 0) / 1024)} Ko - ${doc.url || 'stockage objet'}`
          }));
        }
        if (moduleKey === 'accounting') {
          const entries = await apiRequest('billing', '/billing/accounting/entries');
          rows = entries.map((entry: any) => ({
            name: `${entry.debitAccount} / ${entry.creditAccount}`,
            owner: entry.transaction?.accountType || 'Comptabilite',
            status: entry.transaction?.type || 'ENTRY',
            detail: `${entry.amount} EUR - ${entry.transaction?.description || 'Ecriture comptable'}`
          }));
        }
        if (moduleKey === 'workflows') {
          const workflows = await apiRequest('contracts', '/contracts/workflows/catalog');
          rows = workflows.map((workflow: any) => ({
            name: workflow.name,
            owner: workflow.key,
            status: workflow.available ? 'DISPONIBLE' : 'MANQUANT',
            detail: `${workflow.stepsCount || 0} etapes BPMN configurees`
          }));
        }
        if (moduleKey === 'reporting') {
          const dashboard = await apiRequest('reporting', '/reporting/operational-dashboard');
          rows = [
            ...((dashboard.workQueues?.recentContracts || []).map((contract: any) => ({
              name: contract.policyNumber,
              owner: contract.product?.name || 'Contrats',
              status: contract.status,
              detail: contract.customer?.contacts?.[0]?.email || contract.customerId
            }))),
            ...((dashboard.workQueues?.recentClaims || []).map((claim: any) => ({
              name: claim.claimNumber,
              owner: 'Sinistres',
              status: claim.status,
              detail: claim.description
            })))
          ];
        }
        if (moduleKey === 'audit') {
          const audit = await apiRequest('reporting', '/reporting/audit-trail');
          rows = audit.map((event: any) => ({
            name: `${event.source} - ${event.action}`,
            owner: event.reference,
            status: event.source,
            detail: event.description
          }));
        }
        if (!cancelled) setLiveRows(rows.length > 0 ? rows : module.rows);
      } catch (error) {
        console.error(`Failed to load ${moduleKey} live rows:`, error);
        if (!cancelled) setLiveRows(module.rows);
      } finally {
        if (!cancelled) setIsLoadingLiveRows(false);
      }
    };
    loadLiveRows();
    return () => {
      cancelled = true;
    };
  }, [moduleKey, module.rows]);

  const statuses = ['ALL', ...Array.from(new Set(liveRows.map((row) => row.status)))];
  const filteredRows = liveRows.filter((row) => {
    const matchesQuery = [row.name, row.owner, row.status, row.detail].some((value) =>
      value.toLowerCase().includes(query.toLowerCase())
    );
    const matchesStatus = statusFilter === 'ALL' || row.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const pushActivity = (label: string) => {
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setActivityLog((items) => [`${time} - ${label}`, ...items].slice(0, 5));
  };

  const runModuleAction = async (action: string) => {
    try {
      if (moduleKey === 'documents' && action.toLowerCase().includes('generer')) {
        await apiRequest('documents', '/documents/generate', {
          method: 'POST',
          body: JSON.stringify({
            customerId: '1',
            templateKey: 'contract-special-conditions',
            variables: { policyNumber: 'POL-AUTO-88219', productName: 'AUTO-CONFORT', premium: 45.9 }
          })
        });
      }
      if (moduleKey === 'workflows' && action.toLowerCase().includes('simulation')) {
        await apiRequest('contracts', '/contracts/workflows/run', {
          method: 'POST',
          body: JSON.stringify({
            key: 'contracts/subscription_flow',
            context: { riskScore: 1, reviewStatus: 'APPROVED' }
          })
        });
      }
      if (moduleKey === 'accounting' && action.toLowerCase().includes('exporter sage')) {
        await apiRequest('billing', '/billing/exports/sage');
      }
      if (moduleKey === 'reporting' && action.toLowerCase().includes('exporter')) {
        await apiRequest('reporting', '/reporting/export/excel');
      }
      pushActivity(`${action} execute`);
    } catch (error) {
      console.error(`Failed to run ${action}:`, error);
      pushActivity(`${action} en erreur`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Module entreprise</span>
          <h2 className="text-2xl font-black text-[#0A2540] mt-1">{module.title}</h2>
          <p className="text-sm font-medium text-slate-500 mt-2 max-w-3xl">{module.subtitle}</p>
        </div>
        <button
          onClick={() => pushActivity(`Action rapide lancee sur ${module.title}`)}
          className="px-4 py-2 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98]"
        >
          Lancer action rapide
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {module.metrics.map((metric) => (
          <div key={metric.label} className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{metric.label}</span>
            <div className="mt-2 flex items-end justify-between gap-4">
              <h3 className="text-2xl font-black text-[#0A2540]">{metric.value}</h3>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                metric.tone === 'green' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' :
                metric.tone === 'blue' ? 'text-blue-700 bg-blue-50 border-blue-100' :
                'text-amber-700 bg-amber-50 border-amber-100'
              }`}>
                {metric.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une operation, un statut, un proprietaire..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-600 font-semibold"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>{status === 'ALL' ? 'Tous les statuts' : status}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0A2540]">Operations suivies</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Audit actif</span>
          </div>
          <div className="divide-y divide-slate-100">
            {isLoadingLiveRows && (
              <div className="p-5 text-center text-xs font-semibold text-slate-400">
                Chargement des donnees persistantes...
              </div>
            )}
            {!isLoadingLiveRows && filteredRows.map((row) => (
              <div key={row.name} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => setFavorites((items) => items.includes(row.name) ? items.filter((item) => item !== row.name) : [...items, row.name])}
                    className="mt-0.5 text-slate-300 hover:text-amber-400"
                    title="Favori"
                  >
                    <Star className={`w-4 h-4 ${favorites.includes(row.name) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                  <div>
                    <h4 className="text-sm font-bold text-[#0A2540]">{row.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">{row.detail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-400">{row.owner}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full">
                    {row.status}
                  </span>
                  <button
                    onClick={() => pushActivity(`${row.name} marque comme traite`)}
                    className="text-[10px] font-bold text-[#0A2540] border border-slate-200 px-2 py-1 rounded-lg hover:bg-slate-50"
                  >
                    Traiter
                  </button>
                </div>
              </div>
            ))}
            {filteredRows.length === 0 && (
              <div className="p-8 text-center text-sm font-semibold text-slate-400">
                Aucune operation ne correspond aux filtres.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#0A2540]">Actions attendues</h3>
          {module.actions.map((action) => (
            <button
              key={action}
              onClick={() => runModuleAction(action)}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-between"
            >
              <span>{action}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          ))}
          <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Journal local</h4>
            {activityLog.length > 0 ? (
              activityLog.map((item) => (
                <div key={item} className="text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-2">
                  {item}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 font-medium">Aucune action recente.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function normalizeProduct(product: any) {
  return {
    ...product,
    description: product.description || product.code || product.name,
    coveragesCount: product.coveragesCount ?? product.coverages?.length ?? 0,
    rulesCount: product.rulesCount ?? product.pricingRules?.length ?? 0,
    type: product.type || 'AUTO',
    status: product.status || 'DRAFT'
  };
}

export default function BackofficePortal() {
  const [activeTab, setActiveTab] = useState<BackofficeTab>('crm');
  
  // Data States loaded from API
  const [customers, setCustomers] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any>({
    activeContractsCount: 1248,
    totalPremiums: 458200,
    claimsCount: 37,
    lossRatio: 64.2,
    combinedRatio: 92.5
  });
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [kycFilter, setKycFilter] = useState<string>('ALL');
  const [favorites, setFavorites] = useState<string[]>(['1', '2']);
  
  // Dynamic Products List State
  const [products, setProducts] = useState([
    { id: '1', name: 'AUTO-CONFORT', description: 'Assurance Auto Individuelle', coveragesCount: 4, rulesCount: 1, status: 'ACTIVE', type: 'AUTO' },
    { id: '2', name: 'HOME-ESSENTIAL', description: 'Multirisque Habitation', coveragesCount: 5, rulesCount: 0, status: 'ACTIVE', type: 'HABITATION' },
    { id: '3', name: 'PET-LOVE', description: 'Assurance Chiens & Chats', coveragesCount: 3, rulesCount: 0, status: 'DRAFT', type: 'ANIMAUX' }
  ]);

  // Sidebar State for adding Client
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientType, setNewClientType] = useState<'INDIVIDUAL' | 'COMPANY' | 'ASSOCIATION'>('INDIVIDUAL');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientCity, setNewClientCity] = useState('');

  // Sidebar State for editing Client
  const [editingCustomer, setEditingCustomer] = useState<any>(null);

  // Sidebar State for creating Product
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductType, setNewProductType] = useState('AUTO');
  const [newProductStatus, setNewProductStatus] = useState('DRAFT');
  const [newProductCoveragesCount, setNewProductCoveragesCount] = useState(3);

  // No-code Rule Simulator State
  const [simAge, setSimAge] = useState<number>(30);
  const [simCity, setSimCity] = useState<string>('Paris');
  const [simBasePremium, setSimBasePremium] = useState<number>(500);
  const [simResult, setSimResult] = useState<number | null>(null);

  // Contract Details Panel State (Replaces Gérer alert)
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [isContractLoading, setIsContractLoading] = useState(false);

  // Sidebar State for creating Contract
  const [isNewContractOpen, setIsNewContractOpen] = useState(false);
  const [newContractCustomerId, setNewContractCustomerId] = useState('');
  const [newContractProductId, setNewContractProductId] = useState('');
  const [newContractBrokerId, setNewContractBrokerId] = useState('broker-1');
  const [newContractPolicyNumber, setNewContractPolicyNumber] = useState('');
  const [newContractMonthlyPremium, setNewContractMonthlyPremium] = useState(45.90);
  const [newContractStartDate, setNewContractStartDate] = useState(new Date().toISOString().split('T')[0]);

  // State for editing Contract
  const [isEditingContract, setIsEditingContract] = useState(false);
  const [editContractPolicyNumber, setEditContractPolicyNumber] = useState('');
  const [editContractBrokerId, setEditContractBrokerId] = useState('');
  const [editContractStatus, setEditContractStatus] = useState<any>('ACTIVE');
  const [editContractStartDate, setEditContractStartDate] = useState('');
  const [editContractEndDate, setEditContractEndDate] = useState('');

  // Claims Details/Instruction Panel State (Replaces Instruire alert)
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [isClaimLoading, setIsClaimLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [reserveAmount, setReserveAmount] = useState<number>(0);
  const [reserveType, setReserveType] = useState<'DAMAGE' | 'FEES' | 'RECOVERY'>('DAMAGE');
  const [payoutAmount, setPayoutAmount] = useState<number>(0);
  const [payoutPayee, setPayoutPayee] = useState<string>('');
  const [expertId, setExpertId] = useState<string>('EXP-409');
  const [expertDate, setExpertDate] = useState<string>('2026-06-15');

  // Load all initial data from APIs
  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Fetch CRM customers
      const fetchedCustomers = await apiRequest('crm', '/customers');
      setCustomers(fetchedCustomers);

      // Fetch Contracts
      const fetchedContracts = await apiRequest('contracts', '/contracts');
      setContracts(fetchedContracts);

      // Fetch Product Builder catalog
      const fetchedProducts = await apiRequest('contracts', '/contracts/products');
      setProducts(fetchedProducts.map(normalizeProduct));

      // Fetch Claims
      const fetchedClaims = await apiRequest('claims', '/claims');
      setClaims(fetchedClaims);

      // Fetch KPIs
      const fetchedKpis = await apiRequest('reporting', '/reporting/kpis');
      setKpis(fetchedKpis);
    } catch (error) {
      console.error('Failed to load live data from API microservices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Search query auto-binding to unified crm search endpoint
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      try {
        if (searchQuery.trim() === '') {
          const res = await apiRequest('crm', '/customers');
          setCustomers(res);
        } else {
          const res = await apiRequest('crm', `/customers/search?q=${encodeURIComponent(searchQuery)}`);
          setCustomers(res);
        }
      } catch (error) {
        console.error('Unified CRM search failed:', error);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Toggle Favorite
  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  // Add Client
  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientEmail) return;

    try {
      await apiRequest('crm', '/customers', {
        method: 'POST',
        body: JSON.stringify({
          type: newClientType,
          name: newClientName,
          email: newClientEmail,
          city: newClientCity || 'Paris',
          phone: '06 00 00 00 00'
        })
      });
      setNewClientName('');
      setNewClientEmail('');
      setNewClientCity('');
      setIsSidebarOpen(false);
      await fetchAllData();
    } catch (error) {
      console.error('Failed to create customer:', error);
    }
  };

  // Edit Client Submit
  const handleEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    try {
      const contact = editingCustomer.contacts?.[0];
      const address = editingCustomer.addresses?.[0];
      await apiRequest('crm', `/customers/${editingCustomer.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          kycStatus: editingCustomer.kycStatus,
          score: parseFloat(editingCustomer.score) || 1.0,
          name: editingCustomer.name || (contact ? `${contact.firstName} ${contact.lastName}` : ''),
          email: editingCustomer.email || contact?.email || '',
          city: editingCustomer.city || address?.city || ''
        })
      });
      setEditingCustomer(null);
      await fetchAllData();
    } catch (error) {
      console.error('Failed to update customer:', error);
    }
  };

  // Add Product Submit
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName) return;
    apiRequest('contracts', '/contracts/products', {
      method: 'POST',
      body: JSON.stringify({
        name: newProductName.toUpperCase().replace(/\s+/g, '-'),
        code: newProductName.toUpperCase().replace(/\s+/g, '-'),
        type: newProductType,
        status: newProductStatus,
        coverages: Array.from({ length: newProductCoveragesCount }).map((_, index) => ({
          name: `Garantie ${index + 1}`,
          code: `GAR-${index + 1}`,
          description: 'Garantie initiale configuree depuis le backoffice'
        })),
        pricingRuleJson: JSON.stringify({ basePremium: 500, cityBonus: 'Paris' })
      })
    }).then(async () => {
      setNewProductName('');
      setNewProductDesc('');
      setIsNewProductOpen(false);
      const refreshedProducts = await apiRequest('contracts', '/contracts/products');
      setProducts(refreshedProducts.map(normalizeProduct));
    }).catch((error) => {
      console.error('Failed to create product:', error);
    });
  };

  const handleProductStatus = async (productId: string, action: 'publish' | 'archive') => {
    try {
      await apiRequest('contracts', `/contracts/products/${productId}/${action}`, { method: 'POST' });
      const refreshedProducts = await apiRequest('contracts', '/contracts/products');
      setProducts(refreshedProducts.map(normalizeProduct));
    } catch (error) {
      console.error('Failed to update product status:', error);
    }
  };

  const handleAddStandardCoverage = async (productId: string) => {
    try {
      await apiRequest('contracts', `/contracts/products/${productId}/coverages`, {
        method: 'POST',
        body: JSON.stringify({
          name: 'Assistance premium',
          code: `ASSIST-${Date.now().toString().slice(-4)}`,
          description: 'Garantie ajoutee depuis le Product Builder'
        })
      });
      const refreshedProducts = await apiRequest('contracts', '/contracts/products');
      setProducts(refreshedProducts.map(normalizeProduct));
    } catch (error) {
      console.error('Failed to add coverage:', error);
    }
  };

  // Run Rule Simulator via live contracts quote calculation API
  const runRuleSimulation = async () => {
    try {
      const res = await apiRequest('contracts', '/contracts/quotes', {
        method: 'POST',
        body: JSON.stringify({
          productId: '1',
          customerId: '1',
          age: simAge,
          city: simCity
        })
      });
      setSimResult(res.basePremium);
    } catch (e) {
      console.error('Live simulation failed, falling back to local simulation:', e);
      let premium = simBasePremium;
      if (simAge > 25 && simCity.toLowerCase() === 'paris') {
        premium = premium * 0.9;
      }
      setSimResult(premium);
    }
  };

  // Fetch detailed contract for side sheet
  const handleOpenContractDetails = async (contractId: string) => {
    setIsContractLoading(true);
    setIsEditingContract(false);
    try {
      const detailed = await apiRequest('contracts', `/contracts/${contractId}`);
      setSelectedContract(detailed);
      setEditContractPolicyNumber(detailed.policyNumber || '');
      setEditContractBrokerId(detailed.brokerId || '');
      setEditContractStatus(detailed.status || 'ACTIVE');
      setEditContractStartDate(detailed.startDate ? new Date(detailed.startDate).toISOString().split('T')[0] : '');
      setEditContractEndDate(detailed.endDate ? new Date(detailed.endDate).toISOString().split('T')[0] : '');
    } catch (e) {
      console.error('Failed to load contract details:', e);
    } finally {
      setIsContractLoading(false);
    }
  };

  // Suspend Contract Action
  const handleSuspendContract = async (contractId: string) => {
    try {
      await apiRequest('contracts', `/contracts/${contractId}/suspend`, { method: 'POST' });
      await handleOpenContractDetails(contractId);
      await fetchAllData();
    } catch (e) {
      console.error('Failed to suspend contract:', e);
    }
  };

  // Terminate Contract Action
  const handleTerminateContract = async (contractId: string) => {
    try {
      await apiRequest('contracts', `/contracts/${contractId}/terminate`, { method: 'POST' });
      await handleOpenContractDetails(contractId);
      await fetchAllData();
    } catch (e) {
      console.error('Failed to terminate contract:', e);
    }
  };

  // Create Contract Action
  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContractCustomerId || !newContractProductId || !newContractPolicyNumber) return;
    try {
      await apiRequest('contracts', '/contracts/emit', {
        method: 'POST',
        body: JSON.stringify({
          customerId: newContractCustomerId,
          productId: newContractProductId,
          brokerId: newContractBrokerId,
          policyNumber: newContractPolicyNumber,
          monthlyPremium: parseFloat(newContractMonthlyPremium.toString()),
          startDate: newContractStartDate
        })
      });
      setIsNewContractOpen(false);
      setNewContractCustomerId('');
      setNewContractProductId('');
      setNewContractPolicyNumber('');
      setNewContractBrokerId('broker-1');
      await fetchAllData();
    } catch (error) {
      console.error('Failed to create contract:', error);
    }
  };

  // Edit Contract Submit Action
  const handleEditContractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract) return;
    try {
      await apiRequest('contracts', `/contracts/${selectedContract.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          policyNumber: editContractPolicyNumber,
          brokerId: editContractBrokerId,
          status: editContractStatus,
          startDate: editContractStartDate,
          endDate: editContractEndDate || null
        })
      });
      setIsEditingContract(false);
      await handleOpenContractDetails(selectedContract.id);
      await fetchAllData();
    } catch (error) {
      console.error('Failed to update contract:', error);
    }
  };

  // Delete Contract Action
  const handleDeleteContract = async (contractId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer définitivement ce contrat ? Cette action est irréversible.')) return;
    try {
      await apiRequest('contracts', `/contracts/${contractId}`, {
        method: 'DELETE'
      });
      setSelectedContract(null);
      setIsEditingContract(false);
      await fetchAllData();
    } catch (error) {
      console.error('Failed to delete contract:', error);
    }
  };

  // Fetch claim details for side sheet
  const handleOpenClaimInstruction = async (claimId: string) => {
    setIsClaimLoading(true);
    setAiSummary('');
    try {
      const detailed = await apiRequest('claims', `/claims/${claimId}`);
      setSelectedClaim(detailed);
    } catch (e) {
      console.error('Failed to load claim details:', e);
    } finally {
      setIsClaimLoading(false);
    }
  };

  // Adjust Claim Reserves Action
  const handleAdjustReserves = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim || reserveAmount <= 0) return;
    try {
      await apiRequest('claims', `/claims/${selectedClaim.id}/reserves`, {
        method: 'POST',
        body: JSON.stringify({ amount: reserveAmount, type: reserveType })
      });
      setReserveAmount(0);
      await handleOpenClaimInstruction(selectedClaim.id);
      await fetchAllData();
    } catch (e) {
      console.error('Failed to adjust reserves:', e);
    }
  };

  // Payout Claim Action
  const handlePayoutClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim || payoutAmount <= 0 || !payoutPayee) return;
    try {
      await apiRequest('claims', `/claims/${selectedClaim.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({ amount: payoutAmount, payeeId: payoutPayee })
      });
      setPayoutAmount(0);
      setPayoutPayee('');
      await handleOpenClaimInstruction(selectedClaim.id);
      await fetchAllData();
    } catch (e) {
      console.error('Failed to issue payout:', e);
    }
  };

  // Assign Expert Mission Action
  const handleAssignExpert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim || !expertId) return;
    try {
      await apiRequest('claims', `/claims/${selectedClaim.id}/expert`, {
        method: 'POST',
        body: JSON.stringify({ expertId, scheduledDate: expertDate })
      });
      await handleOpenClaimInstruction(selectedClaim.id);
      await fetchAllData();
    } catch (e) {
      console.error('Failed to assign expert:', e);
    }
  };

  // AI Dossier Summary Action
  const handleGenerateAISummary = async () => {
    if (!selectedClaim) return;
    setIsAiLoading(true);
    try {
      const res = await apiRequest('ai', '/ai/summarize-claim', {
        method: 'POST',
        body: JSON.stringify({ claimId: selectedClaim.id })
      });
      setAiSummary(res.summary);
    } catch (e) {
      console.error('AI Summary service failed:', e);
      setAiSummary('Erreur de génération du résumé IA.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // AI Fraud Scoring Action
  const handleEvaluateFraudScore = async () => {
    if (!selectedClaim) return;
    setIsAiLoading(true);
    try {
      const res = await apiRequest('ai', '/ai/fraud-score', {
        method: 'POST',
        body: JSON.stringify({ claimId: selectedClaim.id })
      });
      await handleOpenClaimInstruction(selectedClaim.id);
      await fetchAllData();
    } catch (e) {
      console.error('AI Fraud Score service failed:', e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Filter Customers locally for UI options
  const filteredCustomers = customers.filter(c => {
    const matchesKyc = kycFilter === 'ALL' ? true : c.kycStatus === kycFilter;
    return matchesKyc;
  });

  return (
    <div className="min-h-screen flex bg-[#FAF9F6]">
      {/* LEFT NAVIGATION BAR */}
      <aside className="w-64 border-r border-slate-200/60 bg-white flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-slate-100 flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0A2540] text-white">
              <Shield className="w-4.5 h-4.5 text-[#00D4B2]" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-[#0A2540]">INSURE<span className="text-[#00D4B2]">FLOW</span></span>
              <p className="text-[9px] font-bold text-slate-400 tracking-wider">BACKOFFICE COMPAGNIE</p>
            </div>
          </div>

          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
            {[
              { id: 'crm', label: 'CRM central', icon: Users },
              { id: 'products', label: 'Parametrage produit', icon: Sliders },
              { id: 'contracts', label: 'Gestion des contrats', icon: FileText },
              { id: 'claims', label: 'Gestion des sinistres', icon: Shield },
              { id: 'accounting', label: 'Comptabilite technique et generale', icon: CreditCard },
              { id: 'documents', label: 'GED, edictique et distribution', icon: FileDigit },
              { id: 'workflows', label: 'Workflows & automatisation', icon: Activity },
              { id: 'reporting', label: 'Reporting & ODI', icon: Calendar },
              { id: 'api', label: 'API REST & interoperabilite', icon: Settings },
              { id: 'admin', label: 'Administration & RBAC', icon: User },
              { id: 'audit', label: 'Audit trail & conformite', icon: ShieldAlert },
              { id: 'ai', label: 'IA & aide a la decision', icon: Sparkles },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as BackofficeTab)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors text-left ${isActive ? 'bg-[#0A2540] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="leading-tight">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 text-xs font-semibold text-slate-400 flex items-center justify-between">
          <span>Mode Admin</span>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* TOP HEADER */}
        <header className="h-16 border-b border-slate-200/60 bg-white px-8 flex items-center justify-between gap-4">
          <div className="flex-1 max-w-lg relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
              placeholder="Recherche globale instantanée (Ctrl+K)..." 
              className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540] bg-slate-50/50 cursor-pointer"
              readOnly
            />
          </div>

          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2] border premium-border px-3 py-1.5 rounded-lg bg-slate-50">
              Retour Portail
            </Link>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-8 max-w-7xl w-full mx-auto space-y-8">
          
          {/* CORE STATS WIDGETS */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contrats Actifs</span>
                <h3 className="text-2xl font-black text-[#0A2540] mt-1">{loading ? '...' : kpis.activeContractsCount}</h3>
              </div>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +12% ce mois
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Primes Émises</span>
                <h3 className="text-2xl font-black text-[#0A2540] mt-1">{loading ? '...' : `${kpis.totalPremiums.toLocaleString()} €`}</h3>
              </div>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +8.4% ce mois
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sinistres Ouverts</span>
                <h3 className="text-2xl font-black text-[#0A2540] mt-1">{loading ? '...' : kpis.claimsCount}</h3>
              </div>
              <span className="inline-flex items-center text-[10px] font-bold text-red-500 mt-4">
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" /> -4% ce mois
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Loss Ratio (S/P)</span>
                <h3 className="text-2xl font-black text-[#0A2540] mt-1">{loading ? '...' : `${kpis.lossRatio}%`}</h3>
              </div>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-4">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> Combined: {loading ? '...' : kpis.combinedRatio}%
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tâches Urgentes</span>
                <h3 className="text-2xl font-black text-[#0A2540] mt-1">5</h3>
              </div>
              <span className="inline-flex items-center text-[10px] font-bold text-amber-500 mt-4">
                <Clock className="w-3.5 h-3.5 mr-1" /> Requiert attention
              </span>
            </div>
          </div>

          {/* TAB CONTENT: CRM CENTRAL */}
          {activeTab === 'crm' && (
            <div className="space-y-6">
              {/* Header with Search and Filter tools directly embedded */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-80">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher par nom, email, téléphone..." 
                      className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                    />
                  </div>
                  
                  <select 
                    value={kycFilter}
                    onChange={(e) => setKycFilter(e.target.value)}
                    className="py-1.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 bg-slate-50 focus:outline-none"
                  >
                    <option value="ALL">Tous les KYC</option>
                    <option value="APPROVED">Validés</option>
                    <option value="PENDING">En cours</option>
                    <option value="REJECTED">Rejetés</option>
                  </select>
                </div>

                <div className="flex gap-3 w-full sm:w-auto justify-end">
                  <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                  >
                    <Plus className="w-4 h-4" /> Nouveau Client
                  </button>
                </div>
              </div>

              {/* Customers Table */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4 w-12">Favori</th>
                        <th className="px-6 py-4">Client</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Ville</th>
                        <th className="px-6 py-4">Statut KYC</th>
                        <th className="px-6 py-4 text-center">Score Risque</th>
                        <th className="px-6 py-4 text-center">Contrats</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Chargement des données en direct...
                          </td>
                        </tr>
                      ) : filteredCustomers.length > 0 ? (
                        filteredCustomers.map(customer => {
                          const contact = customer.contacts?.[0];
                          const name = contact ? `${contact.firstName} ${contact.lastName}` : 'Client Inconnu';
                          const email = contact?.email || 'N/A';
                          const city = customer.addresses?.[0]?.city || 'Inconnu';
                          const contractsCount = contracts.filter(c => c.customerId === customer.id).length;

                          return (
                            <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4">
                                <button 
                                  onClick={() => toggleFavorite(customer.id)}
                                  className={`transition-colors ${favorites.includes(customer.id) ? 'text-amber-400' : 'text-slate-300 hover:text-slate-400'}`}
                                >
                                  <Star className="w-4 h-4 fill-current" />
                                </button>
                              </td>
                              <td className="px-6 py-4 font-semibold text-[#0A2540]">
                                <div>
                                  {name}
                                  <span className="block text-xs font-normal text-slate-400">{email}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                {customer.type}
                              </td>
                              <td className="px-6 py-4 text-slate-500">{city}</td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                  customer.kycStatus === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                  customer.kycStatus === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                  'bg-red-50 text-red-700 border-red-100'
                                }`}>
                                  {customer.kycStatus === 'APPROVED' && <CheckCircle className="w-3.5 h-3.5" />}
                                  {customer.kycStatus === 'PENDING' && <Clock className="w-3.5 h-3.5" />}
                                  {customer.kycStatus === 'REJECTED' && <AlertCircle className="w-3.5 h-3.5" />}
                                  {customer.kycStatus === 'APPROVED' ? 'Validé' : customer.kycStatus === 'PENDING' ? 'En attente' : 'Rejeté'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center font-bold text-slate-600">{customer.score}</td>
                              <td className="px-6 py-4 text-center font-bold text-[#0A2540]">{contractsCount}</td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => setEditingCustomer({
                                    id: customer.id,
                                    name,
                                    email,
                                    city,
                                    kycStatus: customer.kycStatus,
                                    score: customer.score,
                                    contacts: customer.contacts,
                                    addresses: customer.addresses
                                  })}
                                  className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2]"
                                >
                                  Éditer
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Aucun client ne correspond aux critères de recherche.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: PRODUCTS BUILDER & RULES SIMULATOR */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Product list */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Moteur No-code Produits</h3>
                  <p className="text-xs font-medium text-slate-400">Configurez les garanties, franchises et règles de tarification métier.</p>
                </div>

                <div className="space-y-4">
                  {products.map(prod => (
                    <div key={prod.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                        <span className="text-xs font-bold text-[#0A2540] uppercase tracking-wider">{prod.name}</span>
                        <h4 className="text-sm font-bold text-[#0A2540] mt-0.5">{prod.description}</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          {prod.coveragesCount} garanties configurées • {prod.rulesCount > 0 ? `${prod.rulesCount} table de décision active` : 'Règles standards'}
                        </p>
                        </div>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        prod.status === 'ACTIVE' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                        prod.status === 'ARCHIVED' ? 'text-slate-500 bg-slate-100 border-slate-200' :
                        'text-amber-600 bg-amber-50 border-amber-100'
                      }`}>
                        {prod.status === 'ACTIVE' ? 'Actif' : prod.status === 'ARCHIVED' ? 'Archive' : 'Brouillon'}
                      </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/60">
                        <button
                          onClick={() => handleAddStandardCoverage(prod.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-600 hover:text-[#0A2540]"
                        >
                          Ajouter garantie
                        </button>
                        {prod.status !== 'ACTIVE' && (
                          <button
                            onClick={() => handleProductStatus(prod.id, 'publish')}
                            className="px-2.5 py-1 rounded-lg border border-emerald-100 bg-emerald-50 text-[10px] font-bold text-emerald-700"
                          >
                            Publier
                          </button>
                        )}
                        {prod.status !== 'ARCHIVED' && (
                          <button
                            onClick={() => handleProductStatus(prod.id, 'archive')}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-500"
                          >
                            Archiver
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => setIsNewProductOpen(true)}
                  className="w-full py-2 border border-dashed border-slate-300 hover:border-[#0A2540] hover:text-[#0A2540] text-slate-400 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Créer un nouveau Produit
                </button>
              </div>

              {/* No-code Rule Simulator (Rule Engine) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#00D4B2]" /> Moteur de Règles (Rules Engine)
                  </h3>
                  <p className="text-xs font-medium text-slate-400">Simulez les règles de tarification (IF / ELSE) en temps réel.</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border premium-border font-mono text-xs text-slate-600 space-y-2">
                  <p className="text-slate-400">{"// Règle active : SI Âge < 25 ALORS +100€, SI Ville = Paris ALORS +50€"}</p>
                  <p className="text-slate-400">{"// Règle en base de données gérée par le microservice"}</p>
                  <p>
                    <span className="text-blue-600">IF</span> (age &lt; 25) &#123; premium += 100; &#125;
                  </p>
                  <p>
                    <span className="text-blue-600">IF</span> (city === <span className="text-emerald-600">{"\"Paris\""}</span>) &#123; premium += 50; &#125;
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Âge du conducteur</label>
                      <input 
                        type="number" 
                        value={simAge}
                        onChange={(e) => setSimAge(Number(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville de résidence</label>
                      <input 
                        type="text" 
                        value={simCity}
                        onChange={(e) => setSimCity(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prime de base (€)</label>
                    <input 
                      type="number" 
                      value={simBasePremium}
                      onChange={(e) => setSimBasePremium(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                      readOnly
                    />
                  </div>

                  <button 
                    onClick={runRuleSimulation}
                    className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Play className="w-4 h-4 text-[#00D4B2]" /> Lancer la Simulation API
                  </button>

                  {simResult !== null && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-800">Prime Mensuelle Estimée :</span>
                      <span className="text-lg font-black text-emerald-700">{parseFloat((simResult / 12).toFixed(2))} €/mois</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: CONTRACTS */}
          {activeTab === 'contracts' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                  <div>
                    <h3 className="text-lg font-bold text-[#0A2540]">Gestion des Contrats</h3>
                    <p className="text-xs font-medium text-slate-400">Consultez, modifiez ou résiliez les polices d&apos;assurance en cours.</p>
                  </div>
                  <button 
                    onClick={() => {
                      setIsNewContractOpen(true);
                      if (customers.length > 0) setNewContractCustomerId(customers[0].id);
                      if (products.length > 0) setNewContractProductId(products[0].id);
                      setNewContractPolicyNumber(`POL-AUTO-${Math.floor(10000 + Math.random() * 90000)}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                  >
                    <Plus className="w-4 h-4" /> Nouveau Contrat
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4">N° Police</th>
                        <th className="px-6 py-4">Client</th>
                        <th className="px-6 py-4">Produit</th>
                        <th className="px-6 py-4 text-center">Prime</th>
                        <th className="px-6 py-4">Statut</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Chargement des contrats...
                          </td>
                        </tr>
                      ) : contracts.length > 0 ? (
                        contracts.map((contract) => {
                          const contact = contract.customer?.contacts?.[0];
                          const clientName = contact ? `${contact.firstName} ${contact.lastName}` : 'Inconnu';
                          const productName = contract.product?.name || 'Assurance';
                          // Sim or retrieve premium
                          const premiumDisplay = "45.90 €/mois";

                          return (
                            <tr key={contract.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4 font-mono font-bold text-[#0A2540]">{contract.policyNumber}</td>
                              <td className="px-6 py-4 font-semibold text-slate-700">{clientName}</td>
                              <td className="px-6 py-4 text-slate-500">{productName}</td>
                              <td className="px-6 py-4 text-center font-bold text-[#0A2540]">{premiumDisplay}</td>
                              <td className="px-6 py-4">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                                  contract.status === 'ACTIVE' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                                  contract.status === 'SUSPENDED' ? 'text-amber-600 bg-amber-50 border-amber-100' :
                                  'text-rose-600 bg-rose-50 border-rose-100'
                                }`}>
                                  {contract.status === 'ACTIVE' ? 'Actif' : contract.status === 'SUSPENDED' ? 'Suspendu' : 'Résilier'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => handleOpenContractDetails(contract.id)}
                                  className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2]"
                                >
                                  Gérer
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Aucun contrat enregistré.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: CLAIMS */}
          {activeTab === 'claims' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#0A2540]">Instruction de Sinistres</h3>
                    <p className="text-xs font-medium text-slate-400">Validez les dossiers de sinistres déclarés et suivez les expertises.</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Réf Sinistre</th>
                        <th className="px-6 py-4">Client</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Statut</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Chargement des sinistres...
                          </td>
                        </tr>
                      ) : claims.length > 0 ? (
                        claims.map((claim) => {
                          const contact = claim.customer?.contacts?.[0];
                          const clientName = contact ? `${contact.firstName} ${contact.lastName}` : 'Inconnu';
                          const eventDateFormatted = new Date(claim.eventDate).toLocaleDateString('fr-FR');

                          return (
                            <tr key={claim.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4 font-mono font-bold text-[#0A2540]">{claim.claimNumber}</td>
                              <td className="px-6 py-4 font-semibold text-slate-700">{clientName}</td>
                              <td className="px-6 py-4 text-slate-500 max-w-xs truncate">{claim.description}</td>
                              <td className="px-6 py-4 text-slate-500">{eventDateFormatted}</td>
                              <td className="px-6 py-4">
                                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                                  claim.status === 'PAID' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                                  claim.status === 'VALIDATED' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                                  'text-amber-600 bg-amber-50 border-amber-100'
                                }`}>
                                  {claim.status === 'PAID' ? 'Payé' : claim.status === 'VALIDATED' ? 'Validé' : 'Déclaré'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => handleOpenClaimInstruction(claim.id)}
                                  className="text-xs font-bold text-[#0A2540] hover:text-[#00D4B2]"
                                >
                                  Instruire
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-semibold">
                            Aucun sinistre déclaré.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {(['accounting', 'documents', 'workflows', 'reporting', 'api', 'admin', 'audit', 'ai'] as const).includes(activeTab as any) && (
            <EnterpriseModuleView
              moduleKey={activeTab as keyof typeof enterpriseModules}
              module={enterpriseModules[activeTab as keyof typeof enterpriseModules]}
            />
          )}

        </div>
      </main>

      {/* RIGHT SLIDE-OVER SIDEBAR (Add Customer) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Créer une Fiche Client</h3>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-6 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type de Client</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button 
                      type="button"
                      onClick={() => setNewClientType('INDIVIDUAL')}
                      className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center ${newClientType === 'INDIVIDUAL' ? 'bg-[#0A2540] text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      Particulier
                    </button>
                    <button 
                      type="button"
                      onClick={() => setNewClientType('COMPANY')}
                      className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center ${newClientType === 'COMPANY' ? 'bg-[#0A2540] text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      Entreprise
                    </button>
                    <button 
                      type="button"
                      onClick={() => setNewClientType('ASSOCIATION')}
                      className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center ${newClientType === 'ASSOCIATION' ? 'bg-[#0A2540] text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      Association
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nom complet ou Raison sociale</label>
                  <input 
                    type="text" 
                    required
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="ex. Marie Curie ou Acme Corp"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adresse email</label>
                  <input 
                    type="email" 
                    required
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    placeholder="ex. contact@acme.com"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville</label>
                  <input 
                    type="text" 
                    value={newClientCity}
                    onChange={(e) => setNewClientCity(e.target.value)}
                    placeholder="ex. Paris"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                >
                  Ajouter le Client
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * La création d&apos;un client génère automatiquement une interaction de type SYSTEM dans son historique d&apos;audit.
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SLIDE-OVER SIDEBAR (Edit Customer) */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Modifier la Fiche Client</h3>
                <button 
                  onClick={() => setEditingCustomer(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditClient} className="space-y-6 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nom complet</label>
                  <input 
                    type="text" 
                    required
                    value={editingCustomer.name}
                    onChange={(e) => setEditingCustomer({...editingCustomer, name: e.target.value})}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adresse email</label>
                  <input 
                    type="email" 
                    required
                    value={editingCustomer.email}
                    onChange={(e) => setEditingCustomer({...editingCustomer, email: e.target.value})}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville</label>
                  <input 
                    type="text" 
                    required
                    value={editingCustomer.city}
                    onChange={(e) => setEditingCustomer({...editingCustomer, city: e.target.value})}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut KYC</label>
                  <select 
                    value={editingCustomer.kycStatus}
                    onChange={(e) => setEditingCustomer({...editingCustomer, kycStatus: e.target.value})}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                  >
                    <option value="APPROVED">Validé</option>
                    <option value="PENDING">En attente</option>
                    <option value="REJECTED">Rejeté</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Score de Risque</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={editingCustomer.score}
                    onChange={(e) => setEditingCustomer({...editingCustomer, score: parseFloat(e.target.value) || 0.0})}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                >
                  Enregistrer les modifications
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED CONTRACT DETAILS PANEL (Replaces Gérer alert) */}
      {selectedContract && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[500px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gérer le Contrat</span>
                  <h3 className="text-lg font-extrabold text-[#0A2540] font-mono">{selectedContract.policyNumber}</h3>
                </div>
                <button 
                  onClick={() => setSelectedContract(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isContractLoading ? (
                <div className="text-center text-slate-400 text-xs font-semibold py-12">
                  Chargement des détails...
                </div>
              ) : (
                <div className="space-y-6 text-sm">
                  {isEditingContract ? (
                    <form onSubmit={handleEditContractSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">N° de Police</label>
                        <input
                          type="text"
                          required
                          value={editContractPolicyNumber}
                          onChange={(e) => setEditContractPolicyNumber(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Courtier (ID)</label>
                        <input
                          type="text"
                          required
                          value={editContractBrokerId}
                          onChange={(e) => setEditContractBrokerId(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut</label>
                        <select
                          value={editContractStatus}
                          onChange={(e: any) => setEditContractStatus(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                        >
                          <option value="DRAFT">Brouillon</option>
                          <option value="PENDING_VALIDATION">En attente de validation</option>
                          <option value="ACTIVE">Actif</option>
                          <option value="SUSPENDED">Suspendu</option>
                          <option value="TERMINATED">Résilié</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date d&apos;effet</label>
                          <input
                            type="date"
                            required
                            value={editContractStartDate}
                            onChange={(e) => setEditContractStartDate(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date de fin (optionnelle)</label>
                          <input
                            type="date"
                            value={editContractEndDate}
                            onChange={(e) => setEditContractEndDate(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 pt-4 border-t border-slate-100">
                        <button
                          type="submit"
                          className="flex-1 py-2 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053]"
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingContract(false)}
                          className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* Client and Product card */}
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-slate-400" />
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Assuré</span>
                            <p className="font-bold text-[#0A2540]">
                              {selectedContract.customer?.contacts?.[0] 
                                ? `${selectedContract.customer.contacts[0].firstName} ${selectedContract.customer.contacts[0].lastName}` 
                                : 'Client Inconnu'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 border-t border-slate-200/50 pt-3">
                          <Briefcase className="w-5 h-5 text-slate-400" />
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Produit d&apos;assurance</span>
                            <p className="font-bold text-[#0A2540]">{selectedContract.product?.name}</p>
                          </div>
                        </div>
                      </div>

                      {/* Dates and Status */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Date d&apos;effet</span>
                          <p className="font-semibold text-slate-700">{new Date(selectedContract.startDate).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Statut Actuel</span>
                          <p className="mt-0.5">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                              selectedContract.status === 'ACTIVE' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                              selectedContract.status === 'SUSPENDED' ? 'text-amber-600 bg-amber-50 border-amber-100' :
                              selectedContract.status === 'DRAFT' ? 'text-slate-600 bg-slate-50 border-slate-200' :
                              selectedContract.status === 'PENDING_VALIDATION' ? 'text-indigo-600 bg-indigo-50 border-indigo-100' :
                              'text-rose-600 bg-rose-50 border-rose-100'
                            }`}>
                              {selectedContract.status === 'ACTIVE' ? 'Actif' : 
                               selectedContract.status === 'SUSPENDED' ? 'Suspendu' : 
                               selectedContract.status === 'DRAFT' ? 'Brouillon' : 
                               selectedContract.status === 'PENDING_VALIDATION' ? 'Validation' : 
                               'Résilié'}
                            </span>
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl col-span-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Courtier Distributeur</span>
                          <p className="font-semibold text-slate-700">{selectedContract.brokerId || 'Aucun'}</p>
                        </div>
                      </div>

                      {/* Admin Actions */}
                      <div className="space-y-3 pt-6 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Actions Administratives</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setIsEditingContract(true)}
                            className="flex-1 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-xs"
                          >
                            Modifier le Contrat
                          </button>
                          <button
                            onClick={() => handleDeleteContract(selectedContract.id)}
                            className="flex-1 py-2 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-50 text-xs font-bold text-red-700 transition-all shadow-xs"
                          >
                            Supprimer le Contrat
                          </button>
                        </div>
                        {selectedContract.status !== 'SUSPENDED' && selectedContract.status !== 'TERMINATED' && (
                          <button
                            onClick={() => handleSuspendContract(selectedContract.id)}
                            className="w-full py-2.5 rounded-lg border border-amber-200 text-amber-700 bg-amber-50/50 hover:bg-amber-50 text-xs font-bold transition-all shadow-xs"
                          >
                            Suspendre le Contrat (Défaut de paiement, etc.)
                          </button>
                        )}
                        {selectedContract.status !== 'TERMINATED' && (
                          <button
                            onClick={() => handleTerminateContract(selectedContract.id)}
                            className="w-full py-2.5 rounded-lg border border-red-200 text-red-700 bg-red-50/50 hover:bg-red-100 text-xs font-bold transition-all shadow-xs"
                          >
                            Résilier le Contrat (Avenant de résiliation)
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * Toute suspension ou résiliation est auditée et notifiée au courtier distributeur.
            </div>
          </div>
        </div>
      )}

      {/* DETAILED CLAIM INSTRUCTION PANEL (Replaces Instruire alert) */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[550px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instruction Sinistre</span>
                  <h3 className="text-lg font-extrabold text-[#0A2540] font-mono">{selectedClaim.claimNumber}</h3>
                </div>
                <button 
                  onClick={() => setSelectedClaim(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isClaimLoading ? (
                <div className="text-center text-slate-400 text-xs font-semibold py-12">
                  Chargement du dossier...
                </div>
              ) : (
                <div className="space-y-6 text-sm">
                  {/* Claim Header Info */}
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-400">Statut :</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                        selectedClaim.status === 'PAID' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                        selectedClaim.status === 'VALIDATED' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                        'text-amber-600 bg-amber-50 border-amber-100'
                      }`}>{selectedClaim.status}</span>
                    </div>
                    <p className="text-slate-700 font-semibold mt-2">{selectedClaim.description}</p>
                    <div className="text-slate-400 text-xs flex justify-between pt-2 border-t border-slate-200/50">
                      <span>Date incident : {new Date(selectedClaim.eventDate).toLocaleDateString('fr-FR')}</span>
                      <span>Déclaration : {new Date(selectedClaim.declarationDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>

                  {/* AI Copilot Card */}
                  <div className="p-4 bg-slate-50 border border-indigo-100 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-bold text-indigo-900 uppercase">Copilote IA Okayo</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        selectedClaim.fraudScore > 0.6 ? 'text-red-700 bg-red-50 border-red-100' :
                        selectedClaim.fraudScore > 0.3 ? 'text-amber-700 bg-amber-50 border-amber-100' :
                        'text-emerald-700 bg-emerald-50 border-emerald-100'
                      }`}>
                        Fraude : {(selectedClaim.fraudScore * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleGenerateAISummary}
                        className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100"
                        disabled={isAiLoading}
                      >
                        {isAiLoading ? 'Analyse...' : 'Générer Résumé'}
                      </button>
                      <button
                        onClick={handleEvaluateFraudScore}
                        className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100"
                        disabled={isAiLoading}
                      >
                        Évaluer Risque
                      </button>
                    </div>

                    {aiSummary && (
                      <pre className="p-3 bg-white border border-slate-150 rounded-lg text-slate-600 text-xs font-sans whitespace-pre-wrap leading-relaxed shadow-inner max-h-48 overflow-y-auto">
                        {aiSummary}
                      </pre>
                    )}
                  </div>

                  {/* Financial status */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Réserves Actives</span>
                      <p className="font-extrabold text-[#0A2540] text-base">
                        {selectedClaim.reserves?.reduce((sum: number, r: any) => sum + r.amount, 0) || 0} €
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Règlements Versés</span>
                      <p className="font-extrabold text-blue-600 text-base">
                        {selectedClaim.payments?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0} €
                      </p>
                    </div>
                  </div>

                  {/* Reserves Form */}
                  <form onSubmit={handleAdjustReserves} className="p-4 border rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ajuster les Réserves</span>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="number"
                        placeholder="Montant (€)"
                        value={reserveAmount === 0 ? '' : reserveAmount}
                        onChange={(e) => setReserveAmount(Number(e.target.value))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                        required
                      />
                      <select
                        value={reserveType}
                        onChange={(e: any) => setReserveType(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option value="DAMAGE">Dommages (Matériel/Corporel)</option>
                        <option value="FEES">Frais d&apos;expertise</option>
                        <option value="RECOVERY">Recours</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-[#0A2540] text-white text-xs font-bold rounded-lg">
                      Enregistrer la Réserve
                    </button>
                  </form>

                  {/* Payout Form */}
                  <form onSubmit={handlePayoutClaim} className="p-4 border rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Émettre un Règlement</span>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="number"
                        placeholder="Montant (€)"
                        value={payoutAmount === 0 ? '' : payoutAmount}
                        onChange={(e) => setPayoutAmount(Number(e.target.value))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                        required
                      />
                      <input 
                        type="text"
                        placeholder="Bénéficiaire (ex: Jean)"
                        value={payoutPayee}
                        onChange={(e) => setPayoutPayee(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg">
                      Émettre le Virement / Chèque
                    </button>
                  </form>

                  {/* Expert Form */}
                  <form onSubmit={handleAssignExpert} className="p-4 border rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Confier une Expertise</span>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text"
                        placeholder="ID Expert"
                        value={expertId}
                        onChange={(e) => setExpertId(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                        required
                      />
                      <input 
                        type="date"
                        value={expertDate}
                        onChange={(e) => setExpertDate(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border text-xs font-bold rounded-lg">
                      Assigner l&apos;Expert
                    </button>
                  </form>

                  {/* Timeline Events */}
                  {selectedClaim.events && selectedClaim.events.length > 0 && (
                    <div className="space-y-2 border-t pt-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Historique d&apos;Instruction</span>
                      <div className="space-y-2 max-h-36 overflow-y-auto">
                        {selectedClaim.events.map((evt: any) => (
                          <div key={evt.id} className="text-xs flex gap-2 text-slate-500">
                            <span className="font-mono text-slate-400">[{new Date(evt.timestamp).toLocaleDateString('fr-FR')}]</span>
                            <span className="font-bold text-slate-700">{evt.eventType}:</span>
                            <span>{evt.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] font-medium text-slate-400">
              * Les modifications financières ou experts déclenchent des écritures en comptabilité technique.
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SLIDE-OVER SIDEBAR (Add Contract) */}
      {isNewContractOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Émettre un Contrat</h3>
                <button 
                  onClick={() => setIsNewContractOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateContract} className="space-y-6 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Client (Assuré)</label>
                  <select
                    required
                    value={newContractCustomerId}
                    onChange={(e) => setNewContractCustomerId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                  >
                    <option value="" disabled>Sélectionner un client...</option>
                    {customers.map((c) => {
                      const contact = c.contacts?.[0];
                      const name = contact ? `${contact.firstName} ${contact.lastName}` : c.name || 'Client Inconnu';
                      return (
                        <option key={c.id} value={c.id}>
                          {name} ({contact?.email || c.id})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Produit d&apos;Assurance</label>
                  <select
                    required
                    value={newContractProductId}
                    onChange={(e) => setNewContractProductId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                  >
                    <option value="" disabled>Sélectionner un produit...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">N° de Police</label>
                  <input 
                    type="text" 
                    required
                    value={newContractPolicyNumber}
                    onChange={(e) => setNewContractPolicyNumber(e.target.value)}
                    placeholder="POL-AUTO-12345"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Courtier (ID)</label>
                  <input 
                    type="text" 
                    required
                    value={newContractBrokerId}
                    onChange={(e) => setNewContractBrokerId(e.target.value)}
                    placeholder="broker-1"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prime mensuelle (€)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      value={newContractMonthlyPremium}
                      onChange={(e) => setNewContractMonthlyPremium(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date d&apos;effet</label>
                    <input 
                      type="date" 
                      required
                      value={newContractStartDate}
                      onChange={(e) => setNewContractStartDate(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                >
                  Émettre le Contrat
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SLIDE-OVER SIDEBAR (Add Product) */}
      {isNewProductOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-xs">
          <div className="w-[450px] bg-white h-full shadow-2xl p-8 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-[#0A2540]">Créer un Produit d&apos;Assurance</h3>
                <button 
                  onClick={() => setIsNewProductOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-6 mt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nom du produit</label>
                  <input 
                    type="text" 
                    required
                    value={newProductName}
                    onChange={(e) => setNewProductName(e.target.value)}
                    placeholder="ex. AUTO-PREMIUM"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                  <input 
                    type="text" 
                    required
                    value={newProductDesc}
                    onChange={(e) => setNewProductDesc(e.target.value)}
                    placeholder="ex. Assurance Auto tous risques premium"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0A2540]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Branche / Type</label>
                  <select 
                    value={newProductType}
                    onChange={(e) => setNewProductType(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                  >
                    <option value="AUTO">Auto</option>
                    <option value="MOTO">Moto</option>
                    <option value="HABITATION">Habitation</option>
                    <option value="SANTE">Santé</option>
                    <option value="PREVOYANCE">Prévoyance</option>
                    <option value="ANIMAUX">Animaux</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nombre de Garanties</label>
                    <input 
                      type="number" 
                      value={newProductCoveragesCount}
                      onChange={(e) => setNewProductCoveragesCount(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut Initial</label>
                    <select 
                      value={newProductStatus}
                      onChange={(e) => setNewProductStatus(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none"
                    >
                      <option value="DRAFT">Brouillon</option>
                      <option value="ACTIVE">Actif</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0A2540] text-white text-xs font-bold hover:bg-[#0d3053] active:scale-[0.98] transition-all shadow-sm"
                >
                  Ajouter le Produit
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
