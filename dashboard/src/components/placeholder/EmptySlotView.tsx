import React from 'react'
import { Layers, Sparkles, Cpu, BarChart3, Bell } from 'lucide-react'

export const EmptySlotView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] text-center relative overflow-hidden">
        {/* Glow behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-tr from-[#f711a7]/10 to-[#38b0e0]/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#f711a7]/20 to-[#38b0e0]/20 border border-[#f711a7]/40 flex items-center justify-center text-[#f711a7] mx-auto mb-5 shadow-lg shadow-[#f711a7]/10">
            <Layers className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#38b0e0] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Emplacement Réservé (Expansion SaaS)
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-['Outfit']">
            Module Prêt pour l'Intégration
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            Cet onglet est prêt à accueillir vos modules personnalisés à mesure que votre boutique grandit.
          </p>

          {/* Planned modules preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-8 text-left">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
              <BarChart3 className="w-5 h-5 text-[#f711a7] mb-2" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Analytique Avancée</h4>
              <p className="text-[11px] text-slate-400 mt-1">Courbes de conversion, CA prévisionnel & panier moyen.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
              <Cpu className="w-5 h-5 text-[#38b0e0] mb-2" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">IA & Recommandations</h4>
              <p className="text-[11px] text-slate-400 mt-1">Génération automatique de descriptions et prix dynamiques.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
              <Bell className="w-5 h-5 text-emerald-400 mb-2" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Campagnes SMS</h4>
              <p className="text-[11px] text-slate-400 mt-1">Notifications automatiques de livraison vers le client.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
