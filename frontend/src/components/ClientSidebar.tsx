import React from 'react'
import {
  Home,
  ShoppingBag,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from 'lucide-react'

type Tab = 'home' | 'shop' | 'contact'

interface Props {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  cartCount: number
  isCollapsed: boolean
  onToggleCollapse: () => void
  isOpenMobile: boolean
  onCloseMobile: () => void
}

const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'home',    label: 'Accueil',   icon: <Home size={18} /> },
  { id: 'shop',    label: 'Catalogue', icon: <ShoppingBag size={18} /> },
  { id: 'contact', label: 'Contact',   icon: <MessageSquare size={18} /> },
]

export const ClientSidebar: React.FC<Props> = ({
  activeTab,
  onTabChange,
  isCollapsed,
  onToggleCollapse,
  isOpenMobile,
  onCloseMobile,
}) => {
  const renderSidebarContent = (collapsed: boolean, isMobileOverlay: boolean) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Header / Logo section */}
      <div
        style={{
          padding: collapsed ? '16px 8px' : '20px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: collapsed ? 'center' : 'stretch',
          gap: 12,
        }}
      >
        {/* Top bar controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            width: '100%',
          }}
        >
          {!collapsed && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10,
                fontWeight: 700,
                color: 'var(--pink)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: '2px 8px',
                border: '1px solid rgba(247, 17, 167, 0.3)',
                background: 'rgba(247, 17, 167, 0.1)',
                borderRadius: 2,
              }}
            >
              <Sparkles size={11} />
              Boutique
            </span>
          )}

          {/* Collapse button on Desktop OR Close button on Mobile */}
          {isMobileOverlay ? (
            <button
              onClick={onCloseMobile}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Fermer le menu"
            >
              <X size={20} />
            </button>
          ) : (
            <button
              onClick={onToggleCollapse}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                padding: 4,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s',
              }}
              title={collapsed ? 'Agrandir le menu' : 'Rétracter le menu'}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          )}
        </div>

        {/* Logo Display with intense neon glow */}
        {collapsed ? (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px 0',
            }}
            title="GAMESTORE Algeria"
          >
            {/* Glow halo */}
            <div
              style={{
                position: 'absolute',
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(247, 17, 167, 0.5) 0%, rgba(56, 176, 224, 0.3) 60%, transparent 80%)',
                filter: 'blur(6px)',
                pointerEvents: 'none',
              }}
            />
            <img
              src="/image.png"
              alt="Logo"
              style={{
                width: 36,
                height: 36,
                objectFit: 'contain',
                position: 'relative',
                filter: 'drop-shadow(0 0 10px rgba(247, 17, 167, 0.8)) drop-shadow(0 0 18px rgba(56, 176, 224, 0.6))',
              }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                position: 'relative',
                width: 46,
                height: 46,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {/* Neon pulsating glow */}
              <div
                style={{
                  position: 'absolute',
                  inset: -2,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(247, 17, 167, 0.6) 0%, rgba(56, 176, 224, 0.4) 65%, transparent 85%)',
                  filter: 'blur(8px)',
                  animation: 'pulse-pink 3s infinite ease-in-out',
                }}
              />
              <img
                src="/image.png"
                alt="GameStore Logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  position: 'relative',
                  filter: 'drop-shadow(0 0 12px rgba(247, 17, 167, 0.9)) drop-shadow(0 0 20px rgba(56, 176, 224, 0.7))',
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 17,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                GAMESTORE
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: 'var(--cyan)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Algeria
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav
        style={{
          flex: 1,
          padding: collapsed ? '16px 8px' : '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        {!collapsed && (
          <div
            style={{
              fontSize: 10,
              color: 'var(--text-muted)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '4px 8px 6px',
              fontWeight: 600,
            }}
          >
            Navigation
          </div>
        )}

        {navItems.map((item) => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id)
                if (isMobileOverlay) onCloseMobile()
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap: 12,
                padding: collapsed ? '12px 0' : '11px 14px',
                background: active ? 'rgba(247, 17, 167, 0.12)' : 'transparent',
                border: active ? '1px solid rgba(247, 17, 167, 0.35)' : '1px solid transparent',
                borderRadius: 2,
                cursor: 'pointer',
                color: active ? 'var(--pink)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                textAlign: 'left',
                transition: 'all 0.15s ease',
                position: 'relative',
                width: '100%',
              }}
              title={collapsed ? item.label : undefined}
            >
              {active && (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '15%',
                    bottom: '15%',
                    width: 3,
                    background: 'var(--pink)',
                    borderRadius: '0 2px 2px 0',
                    boxShadow: '0 0 8px var(--pink)',
                  }}
                />
              )}
              <span style={{ opacity: active ? 1 : 0.75, display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
            <div style={{ color: 'var(--cyan)', fontWeight: 600, marginBottom: 2 }}>
              Livraison disponible
            </div>
            58 wilayas d'Algérie
          </div>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar: Smooth Collapsible */}
      <aside
        style={{
          width: isCollapsed ? 68 : 'var(--sidebar-w)',
          height: '100vh',
          display: 'none',
          flexDirection: 'column',
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border)',
          flexShrink: 0,
          position: 'relative',
          zIndex: 10,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s ease, border-color 0.3s ease',
        }}
        className="desktop-sidebar"
      >
        {renderSidebarContent(isCollapsed, false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            display: 'flex',
          }}
          className="mobile-sidebar-overlay"
        >
          {/* Backdrop */}
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(7, 2, 39, 0.75)',
              backdropFilter: 'blur(6px)',
            }}
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <div
            style={{
              position: 'relative',
              width: 280,
              maxWidth: '85vw',
              height: '100%',
              background: 'var(--bg-surface)',
              borderRight: '1px solid var(--border)',
              zIndex: 10,
              boxShadow: '10px 0 30px rgba(0,0,0,0.5)',
              animation: 'fadeUp 0.25s ease',
            }}
          >
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}
    </>
  )
}
