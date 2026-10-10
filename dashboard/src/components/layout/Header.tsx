import React from 'react'
import {
  Sun,
  Moon,
  Menu,
  Package,
  ShoppingBag,
  Layers,
  Headphones,
} from 'lucide-react'

import { useTheme } from '../../context/ThemeContext'
import type { TabType } from './Sidebar'

interface HeaderProps {
  activeTab: TabType
  onOpenMobileMenu: () => void
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onOpenMobileMenu }) => {

  const { theme, toggleTheme } = useTheme()

  const getHeaderMeta = () => {
    switch (activeTab) {
      case 'products':
        return {
          title: 'Gestion des Produits',
          subtitle: 'Consultez, modifiez et ajoutez des articles à votre boutique',
          icon: Package,
        }
      case 'orders':
        return {
          title: 'Gestion des Commandes',
          subtitle: 'Suivez les flux de commande et changez leurs statuts en direct',
          icon: ShoppingBag,
        }
      case 'empty_slot':
        return {
          title: 'Espace Réservé',
          subtitle: 'Emplacement disponible pour des fonctionnalités futures',
          icon: Layers,
        }
      case 'support':
        return {
          title: 'Support & Assistance',
          subtitle: 'Informations système, état du backend et contacts techniques',
          icon: Headphones,
        }
    }
  }

  const meta = getHeaderMeta()
  const Icon = meta.icon

  return (
    <header className="sticky top-0 z-20 w-full border-b border-slate-200 dark:border-[#261b6e] bg-white/80 dark:bg-[#070227]/80 backdrop-blur-xl px-4 sm:px-8 py-4 transition-colors duration-200">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile trigger & Page Title */}
        <div className="flex items-center gap-3.5">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            aria-label="Ouvrir le menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f711a7]/15 to-[#38b0e0]/15 border border-[#f711a7]/30 items-center justify-center text-[#f711a7]">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white font-['Outfit']">
                {meta.title}
              </h1>
              <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400">
                {meta.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Theme Toggle, Admin Info & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme switcher */}
          <button
            onClick={toggleTheme}
            type="button"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:text-[#f711a7] dark:hover:text-[#38b0e0] hover:border-[#f711a7]/30 dark:hover:border-[#38b0e0]/30 transition-all duration-200"
            title={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
