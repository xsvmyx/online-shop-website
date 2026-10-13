import React, { useState } from 'react'
import { X, Minus, Plus, Trash2, ShoppingCart, ArrowRight, Package } from 'lucide-react'
import { ProductImage } from './ProductImage'
import type { CartItem, Product } from '../types'
import { CheckoutModal } from './CheckoutModal'

interface Props {
  isOpen: boolean
  onClose: () => void
  cart: CartItem[]
  onUpdateQty: (productId: string, qty: number) => void
  onRemove: (productId: string) => void
  onClearCart: () => void
}

export const CartDrawer: React.FC<Props> = ({
  isOpen, onClose, cart, onUpdateQty, onRemove, onClearCart,
}) => {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            background: 'rgba(7, 2, 39, 0.7)',
            backdropFilter: 'blur(4px)',
          }}
        />
      )}

      {/* Drawer */}
      <aside style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 400, maxWidth: '100vw', zIndex: 50,
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isOpen ? '-20px 0 60px rgba(0,0,0,0.4)' : 'none',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingCart size={18} color="var(--pink)" />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>
              Mon Panier
            </span>
            {itemCount > 0 && (
              <span className="badge">{itemCount}</span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        {cart.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: 12 }}>
            <Package size={48} style={{ opacity: 0.3 }} />
            <div style={{ fontSize: 15, fontWeight: 500 }}>Votre panier est vide</div>
            <div style={{ fontSize: 13 }}>Ajoutez des produits pour commencer</div>
            <button className="btn btn-ghost" onClick={onClose} style={{ marginTop: 8 }}>
              Parcourir le catalogue
            </button>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
            {cart.map(item => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onUpdateQty={onUpdateQty}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        {cart.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total ({itemCount} article{itemCount > 1 ? 's' : ''})</span>
              <div>
                <span style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--pink)' }}>
                  {total.toLocaleString('fr-DZ')}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>DZD</span>
              </div>
            </div>

            <button
              className="btn btn-pink"
              style={{ width: '100%', justifyContent: 'center', fontSize: 15, padding: '12px' }}
              onClick={() => setCheckoutOpen(true)}
            >
              Commander <ArrowRight size={16} />
            </button>

            <button
              onClick={onClearCart}
              style={{
                width: '100%', marginTop: 8,
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', fontSize: 12,
                fontFamily: 'var(--font-body)', padding: '6px',
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#f55')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              Vider le panier
            </button>
          </div>
        )}
      </aside>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        total={total}
        onSuccess={() => {
          setCheckoutOpen(false)
          onClearCart()
          onClose()
        }}
      />
    </>
  )
}

/* ── CartItemRow ───────────────────────────────────────────── */
interface RowProps {
  item: CartItem
  onUpdateQty: (id: string, qty: number) => void
  onRemove: (id: string) => void
}

const CartItemRow: React.FC<RowProps> = ({ item, onUpdateQty, onRemove }) => {
  return (
    <div style={{
      display: 'flex', gap: 12,
      padding: '12px 20px',
      borderBottom: '1px solid rgba(56,176,224,0.07)',
      transition: 'background 0.15s',
    }}
    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {/* Thumb */}
      <div style={{ width: 56, height: 56, flexShrink: 0, overflow: 'hidden', borderRadius: 2, border: '1px solid var(--border)' }}>
        <ProductImage images={item.product.images} alt={item.product.name} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.product.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--pink)', fontWeight: 700, marginTop: 2 }}>
          {item.product.price.toLocaleString('fr-DZ')} DZD
        </div>

        {/* Qty controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <button
            onClick={() => item.quantity > 1 ? onUpdateQty(item.product.id, item.quantity - 1) : onRemove(item.product.id)}
            style={{
              width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 2,
              cursor: 'pointer', color: 'var(--text-secondary)',
            }}
          >
            <Minus size={12} />
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
          <button
            onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
            disabled={item.quantity >= item.product.stock}
            style={{
              width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 2,
              cursor: item.quantity >= item.product.stock ? 'not-allowed' : 'pointer',
              color: item.quantity >= item.product.stock ? 'var(--text-muted)' : 'var(--text-secondary)',
              opacity: item.quantity >= item.product.stock ? 0.5 : 1,
            }}
          >
            <Plus size={12} />
          </button>

          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--cyan)', marginLeft: 4 }}>
            = {(item.product.price * item.quantity).toLocaleString('fr-DZ')} DZD
          </span>
        </div>
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(item.product.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', alignSelf: 'flex-start', padding: 2, transition: 'color 0.15s' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#f55')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}
