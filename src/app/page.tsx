import Link from 'next/link';
import { Shield, Users, Briefcase, FileText, Search, CreditCard, Sparkles, Settings } from 'lucide-react';

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#FAF9F6]">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,212,178,0.05),transparent_50%)]" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      {/* Header */}
      <header className="relative max-w-7xl mx-auto w-full px-6 py-8 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#0A2540] text-white shadow-md">
            <Shield className="w-5 h-5 text-[#00D4B2]" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-[#0A2540]">INSURE<span className="text-[#00D4B2]">FLOW</span></span>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Core Insurance OS</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border premium-border">v1.0.0-beta</span>
        </div>
      </header>

      {/* Hero section */}
      <main className="relative max-w-7xl mx-auto w-full px-6 py-12 flex-1 flex flex-col justify-center z-10">
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium mb-6 border premium-border">
            <Sparkles className="w-3.5 h-3.5 text-[#00D4B2] animate-pulse" />
            L&apos;ERP assurance le plus moderne du march&eacute; europ&eacute;en
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-[#0A2540] leading-[1.15] tracking-tight mb-6">
            Le syst&egrave;me d&apos;exploitation complet de <span className="bg-gradient-to-r from-[#0A2540] to-[#00D4B2] bg-clip-text text-transparent">l&apos;Assurance moderne.</span>
          </h1>
          <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-2xl">
            INSUREFLOW centralise la gestion des contrats, des sinistres, de la facturation et du commissionnement avec une expérience utilisateur incomparable et un paramétrage no-code puissant.
          </p>
        </div>

        {/* Portal selector cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Card 1: Backoffice */}
          <Link href="/backoffice" className="group relative block p-8 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-md hover:border-[#0A2540]/10 hover:translate-y-[-2px] active:scale-[0.99]">
            <div className="w-12 h-12 rounded-xl bg-slate-50 text-[#0A2540] flex items-center justify-center mb-6 group-hover:bg-[#0A2540] group-hover:text-white transition-colors duration-300">
              <Settings className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0A2540] mb-3 flex items-center gap-2">
              Backoffice Compagnie
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">Gestionnaires</span>
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Console d&apos;administration compl&egrave;te pour les gestionnaires d&apos;assurance. CRM, Product Builder no-code, validation des dossiers et r&egrave;glements.
            </p>
            <ul className="space-y-2.5 text-xs font-semibold text-slate-500">
              <li className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#00D4B2]" /> CRM & KYC Central
              </li>
              <li className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#00D4B2]" /> Product Builder & Tarificateur
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#00D4B2]" /> Workflows & Gestion des sinistres
              </li>
            </ul>
          </Link>

          {/* Card 2: Portail Courtier */}
          <Link href="/courtier" className="group relative block p-8 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-md hover:border-[#00D4B2]/20 hover:translate-y-[-2px] active:scale-[0.99]">
            <div className="w-12 h-12 rounded-xl bg-slate-50 text-[#0A2540] flex items-center justify-center mb-6 group-hover:bg-[#00D4B2] group-hover:text-[#0A2540] transition-colors duration-300">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0A2540] mb-3 flex items-center gap-2">
              Portail Courtier
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Distributeurs</span>
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Espace dédié aux courtiers partenaires et apporteurs de clés. Édition de devis immédiats, souscription en ligne et suivi des commissions.
            </p>
            <ul className="space-y-2.5 text-xs font-semibold text-slate-500">
              <li className="flex items-center gap-2">
                <Search className="w-4 h-4 text-emerald-500" /> Comparateur & Tarification Temps Réel
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" /> Émission & Signature Éléctronique
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-500" /> Suivi Commissionnement & KPIs
              </li>
            </ul>
          </Link>

          {/* Card 3: Portail Assuré */}
          <Link href="/assure" className="group relative block p-8 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-md hover:border-slate-300 hover:translate-y-[-2px] active:scale-[0.99]">
            <div className="w-12 h-12 rounded-xl bg-slate-50 text-[#0A2540] flex items-center justify-center mb-6 group-hover:bg-slate-100 group-hover:text-[#0A2540] transition-colors duration-300">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0A2540] mb-3 flex items-center gap-2">
              Portail Assuré
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Clients</span>
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Espace client sécurisé et adapté au mobile. Consultation des contrats, déclaration guidée de sinistres et paiement des cotisations en ligne.
            </p>
            <ul className="space-y-2.5 text-xs font-semibold text-slate-500">
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-400" /> Mes Contrats & Garanties
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" /> Déclaration & Téléchargement GED
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-400" /> Paiements CB & Mandats SEPA
              </li>
            </ul>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative max-w-7xl mx-auto w-full px-6 py-8 border-t border-slate-200/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-semibold z-10">
        <p>© 2026 INSUREFLOW SaaS. Tous droits réservés.</p>
        <div className="flex gap-6 mt-4 sm:mt-0">
          <a href="#" className="hover:text-slate-600 transition-colors">RGPD & Confidentialité</a>
          <a href="#" className="hover:text-slate-600 transition-colors">Documentation API</a>
          <a href="#" className="hover:text-slate-600 transition-colors">Support Technique</a>
        </div>
      </footer>
    </div>
  );
}
