import React from 'react'
import { Home, ShoppingBag, MessageSquare, Zap } from 'lucide-react'

type Tab = 'home' | 'shop' | 'contact'

interface Props {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  cartCount: number
}

const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'home',    label: 'Accueil',   icon: <Home size={18} /> },
  { id: 'shop',    label: 'Catalogue', icon: <ShoppingBag size={18} /> },
  { id: 'contact', label: 'Contact',   icon: <MessageSquare size={18} /> },
]

export const ClientSidebar: React.FC<Props> = ({ activeTab, onTabChange }) => {
  return (
    <aside style={{
      width: 'var(--sidebar-w)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      flexShrink: 0,
      position: 'relative',
      zIndex: 10,
      transition: 'background-color 0.3s ease, border-color 0.3s ease',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/image.png"
            alt="GameStore Logo"
            style={{
              width: 38,
              height: 38,
              objectFit: 'contain',
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              GAMESTORE
            </div>
            <div style={{ fontSize: 10, color: 'var(--cyan)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
              Algeria
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '4px 8px 8px', fontWeight: 600 }}>
          Navigation
        </div>
        {navItems.map(item => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                background: active ? 'rgba(247, 17, 167, 0.12)' : 'transparent',
                border: active ? '1px solid rgba(247, 17, 167, 0.3)' : '1px solid transparent',
                borderRadius: 2,
                cursor: 'pointer',
                color: active ? 'var(--pink)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                textAlign: 'left',
                transition: 'all 0.15s ease',
                position: 'relative',
              }}
              onMouseEnter={e => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(56, 176, 224, 0.08)'
                  ;(e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent'
                  ;(e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'
                }
              }}
            >
              {active && (
                <span style={{
                  position: 'absolute', left: 0, top: '20%', bottom: '20%',
                  width: 2, background: 'var(--pink)',
                  borderRadius: '0 2px 2px 0',
                  boxShadow: '0 0 8px var(--pink)',
                }} />
              )}
              <span style={{ opacity: active ? 1 : 0.7 }}>{item.icon}</span>
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(56, 176, 224, 0.1)' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
          <div style={{ color: 'var(--cyan)', fontWeight: 600, marginBottom: 2 }}>Livraison disponible</div>
          Partout en Algérie
        </div>
      </div>
    </aside>
  )
}
