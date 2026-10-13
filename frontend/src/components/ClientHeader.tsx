import React from 'react'
import { ShoppingCart, Sun, Moon, Menu } from 'lucide-react'

type Tab = 'home' | 'shop' | 'contact'

interface Props {
  activeTab: Tab
  cartCount: number
  onCartOpen: () => void
  isDark: boolean
  onToggleTheme: () => void
  onOpenMobile?: () => void
}

const tabLabels: Record<Tab, string> = {
  home: 'Accueil',
  shop: 'Catalogue',
  contact: 'Contact',
}

export const ClientHeader: React.FC<Props> = ({
  activeTab,
  cartCount,
  onCartOpen,
  isDark,
  onToggleTheme,
  onOpenMobile,
}) => {
  return (
    <header style={{
      height: 'var(--header-h)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 20,
      flexShrink: 0,
      transition: 'background-color 0.3s ease, border-color 0.3s ease',
    }}>
      {/* Left: Mobile hamburger + Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {onOpenMobile && (
          <button
            onClick={onOpenMobile}
            className="mobile-menu-btn"
            style={{
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 2,
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
            title="Ouvrir le menu"
          >
            <Menu size={18} />
          </button>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            GameStore
          </span>
          <span style={{ color: 'var(--border)', fontSize: 12 }}>/</span>
          <span style={{ fontSize: 13, color: 'var(--cyan)', fontWeight: 600 }}>
            {tabLabels[activeTab]}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          title="Changer le thème"
          style={{
            width: 36, height: 36,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 2,
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--cyan)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Cart */}
        <button
          onClick={onCartOpen}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px',
            background: cartCount > 0 ? 'var(--pink)' : 'var(--bg-elevated)',
            border: cartCount > 0 ? 'none' : '1px solid var(--border)',
            borderRadius: 2,
            cursor: 'pointer',
            color: cartCount > 0 ? '#fff' : 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            fontWeight: 600,
            transition: 'all 0.18s ease',
            position: 'relative',
          }}
          onMouseEnter={e => {
            if (cartCount === 0) (e.currentTarget as HTMLElement).style.borderColor = 'var(--cyan)'
          }}
          onMouseLeave={e => {
            if (cartCount === 0) (e.currentTarget as HTMLElement).style.borderColor = 'rgba(56, 176, 224, 0.15)'
          }}
        >
          <ShoppingCart size={16} />
          Panier
          {cartCount > 0 && (
            <span style={{
              background: '#fff',
              color: 'var(--pink)',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 800,
              padding: '0 6px',
              minWidth: 20,
              height: 20,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
