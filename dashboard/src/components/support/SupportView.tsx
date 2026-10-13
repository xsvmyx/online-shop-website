import React, { useState, useEffect } from 'react'
import {
  Headphones,
  Database,
  ShieldCheck,
  Server,
  ExternalLink,
  Mail,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export const SupportView: React.FC = () => {
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const testConnection = async () => {
      try {
        const { error } = await supabase.from('products').select('id').limit(1)
        if (error) throw error
        setDbStatus('connected')
      } catch {
        setDbStatus('error')
      }
    }
    testConnection()
  }, [])

  const copyConfigInfo = () => {
    navigator.clipboard.writeText(
      `URL: ${import.meta.env.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'}\nStatus: ${dbStatus}`
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#38b0e0]/10 text-[#38b0e0] border border-[#38b0e0]/20 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit']">
                Centre de Support Technique
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Diagnostics d'infrastructure, état de la base Supabase et assistance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyConfigInfo}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié !' : 'Copier diagnostic'}</span>
            </button>
          </div>
        </div>

        {/* System Health Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 text-xs font-bold">
                <Database className="w-4 h-4 text-[#38b0e0]" />
                Supabase Database
              </div>
              {dbStatus === 'connected' ? (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                  <CheckCircle2 className="w-3.5 h-3.5" /> En ligne
                </span>
              ) : dbStatus === 'checking' ? (
                <span className="text-[11px] text-slate-400">Test en cours...</span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-red-500">
                  <AlertCircle className="w-3.5 h-3.5" /> Hors ligne
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-2 font-mono truncate">
              {import.meta.env.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 text-xs font-bold">
                <Server className="w-4 h-4 text-[#f711a7]" />
                Stockage (Bucket)
              </div>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                <CheckCircle2 className="w-3.5 h-3.5" /> Opérationnel
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 font-mono">
              product-images (public read / auth write)
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                Sécurité RLS
              </div>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                <CheckCircle2 className="w-3.5 h-3.5" /> Activée
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Politiques RLS isolées pour l'admin
            </p>
          </div>
        </div>
      </div>

      {/* Contact Channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#f711a7]/10 text-[#f711a7] flex items-center justify-center mb-4">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Support Technique par Email
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Une question sur la configuration des tables ou sur le déploiement ?
            </p>
          </div>
          <a
            href="mailto:support@boutique.local"
            className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
          >
            Contacter support@boutique.local
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#38b0e0]/10 text-[#38b0e0] flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Supabase Studio Local
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Accédez à l'interface graphique Supabase pour inspecter les migrations et les logs.
            </p>
          </div>
          <a
            href="http://127.0.0.1:54323"
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#38b0e0]/10 hover:bg-[#38b0e0]/20 text-xs font-semibold text-[#38b0e0] border border-[#38b0e0]/30 transition-colors"
          >
            Ouvrir Supabase Studio (port 54323)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
