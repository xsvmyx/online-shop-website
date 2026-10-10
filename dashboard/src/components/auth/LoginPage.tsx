import React, { useState } from 'react'
import { Lock, Mail, Eye, EyeOff, ShieldCheck, Sparkles, AlertCircle, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export const LoginPage: React.FC = () => {
  const { signIn } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!email || !password) {
      setErrorMessage('Veuillez renseigner votre email et mot de passe.')
      return
    }

    setLoading(true)
    const { error } = await signIn(email.trim(), password)
    setLoading(false)

    if (error) {
      setErrorMessage(
        error.message === 'Invalid login credentials'
          ? 'Identifiants invalides. Vérifiez votre email et mot de passe.'
          : error.message
      )
    }
  }

  const fillDemoCredentials = () => {
    setEmail('admin@example.com')
    setPassword('admin123456')
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#070227] text-white">
      {/* Background ambient lighting effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#f711a7]/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#38b0e0]/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-[#261b6e]/20 blur-[150px] pointer-events-none" />

      {/* Theme toggle in top corner */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
          title="Basculer le thème"
        >
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="rounded-3xl border border-white/10 bg-[#0d063a]/70 backdrop-blur-2xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative group mb-4">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#f711a7] to-[#38b0e0] opacity-70 blur-md group-hover:opacity-100 transition duration-300" />
              <div className="relative w-20 h-20 rounded-2xl bg-[#070227] p-2.5 flex items-center justify-center border border-white/20 shadow-inner">
                <img
                  src="/image.png"
                  alt="Admin Brand Logo"
                  className="w-full h-full object-contain filter drop-shadow"
                />
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#38b0e0] mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Espace Administrateur Sécurisé
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-['Outfit']">
              GAME STORE DASHBOARD
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Connectez-vous pour gérer vos produits et commandes
            </p>
          </div>

          {/* Error feedback */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-300 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-200">Erreur d'authentification</p>
                <p className="text-xs text-red-300/90 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Adresse Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  id="email-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#f711a7] focus:ring-2 focus:ring-[#f711a7]/30 transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Mot de passe
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-12 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#38b0e0] focus:ring-2 focus:ring-[#38b0e0]/30 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full relative group mt-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#f711a7] to-[#d60e90] p-[1px] font-semibold text-white shadow-lg shadow-[#f711a7]/25 hover:shadow-[#f711a7]/40 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className="w-full h-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-[#f711a7] to-[#d60e90] text-sm">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connexion en cours...</span>
                  </>
                ) : (
                  <>
                    <span>Se connecter</span>
                    <Sparkles className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </>
                )}
              </div>
            </button>
          </form>

          {/* Quick Admin Credentials Helper */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center">
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-xs text-[#38b0e0] hover:text-[#38b0e0]/80 underline underline-offset-4 decoration-[#38b0e0]/40 transition-colors"
            >
              Remplir avec les identifiants admin par défaut
            </button>
            <p className="text-[11px] text-slate-500 mt-2 text-center">
              Accès strictement réservé aux gérants de la plateforme. Les inscriptions sont closes.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
