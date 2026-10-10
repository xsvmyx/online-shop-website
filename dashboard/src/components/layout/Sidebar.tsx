import React, { useState, useEffect } from 'react'
import {
  Package,
  ShoppingBag,
  Layers,
  Headphones,
  ChevronRight,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export type TabType = 'products' | 'orders' | 'empty_slot' | 'support'

interface SidebarProps {
  activeTab: TabType
  onSelectTab: (tab: TabType) => void
  productCount?: number
  pendingOrdersCount?: number
  isOpenMobile: boolean
  onCloseMobile: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  productCount = 0,
  pendingOrdersCount = 0,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { user } = useAuth()

  // Persistent collapsed state for desktop
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('store_admin_sidebar_collapsed') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('store_admin_sidebar_collapsed', String(isCollapsed))
  }, [isCollapsed])

  const navItems = [
    {
      id: 'products' as TabType,
      label: 'Produits',
      subtitle: 'Inventaire & catalogue',
      icon: Package,
      badge: productCount > 0 ? productCount : undefined,
      badgeColor: 'bg-[#f711a7]/20 text-[#f711a7] border-[#f711a7]/30',
    },
    {
      id: 'orders' as TabType,
      label: 'Commandes',
      subtitle: 'Clients & livraisons',
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
    {
      id: 'empty_slot' as TabType,
      label: 'Module réservé',
      subtitle: 'Emplacement libre',
      icon: Layers,
      isPlaceholder: true,
    },
    {
      id: 'support' as TabType,
      label: 'Support & Contact',
      subtitle: 'Assistance technique',
      icon: Headphones,
    },
  ]

  const renderContent = (collapsed: boolean) => (
    <div className={`h-full flex flex-col justify-between ${collapsed ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div>
        {/* TOP CONTROLS & LOGO HEADER */}
        {collapsed ? (
          /* COLLAPSED HEADER: NO LOGO AT ALL, ONLY EXPAND BUTTON */
          <div className="flex flex-col items-center pb-4 mb-3 border-b border-slate-200 dark:border-[#261b6e]">
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2.5 rounded-2xl text-slate-500 dark:text-slate-300 hover:text-[#f711a7] hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              title="Agrandir la barre latérale"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          </div>
        ) : (
          /* EXPANDED HEADER: HIGHLIGHTED, LARGER, CENTERED LOGO */
          <div className="pb-6 mb-5 border-b border-slate-200 dark:border-[#261b6e] relative">
            {/* Top row with collapse & mobile close button */}
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#f711a7]/10 text-[#f711a7] border border-[#f711a7]/20">
                <Sparkles className="w-2.5 h-2.5" />
                Store Admin
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsCollapsed(true)}
                  className="hidden md:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                  title="Rétracter la barre latérale"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
                <button
                  onClick={onCloseMobile}
                  className="md:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Prominent centered logo display */}
            <div className="flex flex-col items-center text-center pt-1">
              <div className="relative group mb-3.5">
                {/* Glow ring */}
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#f711a7] via-[#38b0e0] to-[#f711a7] opacity-75 blur-md group-hover:opacity-100 transition duration-300" />
                {/* Large Logo Container */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#070227] p-3 flex items-center justify-center border border-white/20 shadow-2xl shadow-[#f711a7]/20 overflow-hidden">
                  <img
                    src="/image.png"
                    alt="Logo Boutique"
                    className="w-full h-full object-contain filter drop-shadow group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Title & Status */}
              <div className="flex items-center justify-center gap-2">
                <h2 className="font-extrabold text-lg sm:text-xl font-['Outfit'] tracking-wider text-slate-900 dark:text-white">
                  GAME STORE
                </h2>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Système opérationnel" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tableau de Bord E-Commerce
              </p>
            </div>
          </div>
        )}

        {/* NAVIGATION LIST */}
        <div className="space-y-1.5">
          {!collapsed && (
            <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase px-3 mb-2">
              Menu Principal
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => {
                    onSelectTab(item.id)
                    onCloseMobile()
                  }}
                  className={`w-full flex items-center rounded-2xl transition-all duration-200 ${
                    collapsed
                      ? 'justify-center p-3'
                      : 'justify-between px-3.5 py-3 text-left'
                  } ${
                    isActive
                      ? 'bg-gradient-to-r from-[#f711a7]/15 to-[#38b0e0]/10 text-[#f711a7] dark:text-white border border-[#f711a7]/30 shadow-md shadow-[#f711a7]/10'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white border border-transparent'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <div className={`flex items-center gap-3.5 min-w-0 ${collapsed ? 'justify-center' : ''}`}>
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                        isActive
                          ? 'bg-[#f711a7] text-white shadow-md shadow-[#f711a7]/40'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 group-hover:bg-[#38b0e0]/20 group-hover:text-[#38b0e0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    {!collapsed && (
                      <div className="truncate">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isActive
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {item.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    )}
                  </div>

                  {!collapsed && (
                    <div className="flex items-center gap-1.5 ml-2 shrink-0">
                      {item.badge !== undefined && (
                        <span
                          className={`px-2 py-0.5 text-xs font-bold rounded-full border ${item.badgeColor}`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.isPlaceholder && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-white/5 text-slate-400 border border-white/10">
                          Libre
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isActive
                            ? 'text-[#f711a7] translate-x-0.5'
                            : 'text-slate-400 opacity-0 group-hover:opacity-100'
                        }`}
                      />
                    </div>
                  )}

                  {/* Dot indicator if collapsed has badge */}
                  {collapsed && item.badge !== undefined && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#f711a7] ring-2 ring-white dark:ring-[#070227]" />
                  )}
                </button>

                {/* Floating tooltip when collapsed on hover */}
                {collapsed && (
                  <div className="hidden md:group-hover:flex absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-[#120a48] text-white text-xs font-semibold whitespace-nowrap shadow-xl border border-white/10 z-50 items-center gap-2 pointer-events-none">
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.2 bg-[#f711a7] rounded-full text-[10px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ADMIN PROFILE FOOTER (NO LOGOUT BUTTON) */}
      <div className="pt-4 border-t border-slate-200 dark:border-[#261b6e]">
        {collapsed ? (
          <div
            className="flex items-center justify-center p-2 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 relative group"
            title={user?.email || 'Administrateur'}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#f711a7] to-[#38b0e0] flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
            <span className="absolute bottom-1 right-2 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#070227]" />

            <div className="hidden md:group-hover:flex absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-[#120a48] text-white text-xs font-semibold whitespace-nowrap shadow-xl border border-white/10 z-50 pointer-events-none">
              {user?.email || 'Administrateur'}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#f711a7] to-[#38b0e0] flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {user?.email || 'Administrateur'}
              </p>
              <p className="text-[10px] text-emerald-500 dark:text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                Session active
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar: Smooth Collapsible transition between w-72 and w-20 */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r border-slate-200 dark:border-[#261b6e] bg-white dark:bg-[#0d063a]/90 backdrop-blur-xl h-screen sticky top-0 z-30 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        {renderContent(isCollapsed)}
      </aside>

      {/* Mobile Drawer Overlay: Always expanded */}
      {isOpenMobile && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-[#070227] border-r border-slate-200 dark:border-[#261b6e] z-10 shadow-2xl">
            {renderContent(false)}
          </div>
        </div>
      )}
    </>
  )
}
