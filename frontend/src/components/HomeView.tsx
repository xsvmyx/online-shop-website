import React, { useEffect, useState } from 'react'
import { ShoppingCart, ArrowRight, Zap, Star, Package, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ProductImage } from './ProductImage'
import type { Product, CartItem } from '../types'

interface Props {
  onAddToCart: (product: Product) => void
  cart: CartItem[]
  onNavigateShop: () => void
  onSelectProduct: (product: Product) => void
}

export const HomeView: React.FC<Props> = ({ onAddToCart, cart, onNavigateShop, onSelectProduct }) => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .gt('stock', 0)
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data }) => {
        setProducts(data || [])
        setLoading(false)
      })
  }, [])

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* ── Hero ────────────────────────────────────── */}
      <section
        className="hero-container"
        style={{
          position: 'relative',
          padding: '56px 48px 48px',
          overflow: 'hidden',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        {/* bg glow blobs */}
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(247,17,167,0.18) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', left: '30%',
          width: 300, height: 300,
          background: 'radial-gradient(circle, rgba(56,176,224,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src="/image.png"
              alt="Logo"
              style={{
                width: 64,
                height: 64,
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 16px var(--pink-glow))',
              }}
            />
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px',
              border: '1px solid var(--pink)',
              background: 'var(--pink-glow)',
              borderRadius: 2,
              fontSize: 11,
              color: 'var(--pink)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}>
              <Zap size={12} fill="currentColor" />
              Livraison partout en Algérie
            </div>
          </div>

          <h1 style={{
            fontSize: 'clamp(32px, 6vw, 60px)',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginBottom: 20,
          }}>
            Gaming.{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--pink), var(--cyan))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Sans limites.
            </span>
          </h1>

          <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32, maxWidth: 460 }}>
            Les meilleures consoles rétro, manettes et accessoires gaming. Commandez maintenant, livraison rapide dans toute l'Algérie.
          </p>

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-pink" onClick={onNavigateShop} style={{ fontSize: 15, padding: '12px 28px' }}>
              <ShoppingCart size={16} />
              Voir le catalogue
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats bar ───────────────────────────────── */}
      <div
        className="stats-bar"
        style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        {[
          { value: '5+', label: 'Produits disponibles' },
          { value: '100%', label: 'Paiement à la livraison' },
          { value: '48h', label: 'Livraison express' },
        ].map((s, i) => (
          <div
            key={i}
            className="stats-item"
            style={{
              padding: '20px 32px',
              borderRight: i < 2 ? '1px solid var(--border)' : 'none',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 26, fontFamily: 'var(--font-display)', fontWeight: 800, color: i % 2 === 0 ? 'var(--pink)' : 'var(--cyan)' }}>
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Featured products ────────────────────────── */}
      <section className="section-padding" style={{ padding: '40px 48px 48px', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              Produits en vedette
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              Les nouveautés de notre catalogue
            </p>
          </div>
          <button
            onClick={onNavigateShop}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: 'var(--cyan)', fontSize: 13, fontWeight: 600,
              fontFamily: 'var(--font-body)',
            }}
          >
            Tout voir <ChevronRight size={14} />
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {[1,2,3,4].map(i => (
              <div key={i} className="card skeleton" style={{ height: 280 }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {products.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
                inCart={cart.some(c => c.product.id === product.id)}
                animDelay={idx * 60}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

/* ── Product Card ──────────────────────────────────────────── */
interface CardProps {
  product: Product
  onAddToCart: (p: Product) => void
  onSelectProduct: (p: Product) => void
  inCart: boolean
  animDelay?: number
}

const ProductCard: React.FC<CardProps> = ({ product, onAddToCart, onSelectProduct, inCart, animDelay = 0 }) => {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="card animate-fade-up"
      onClick={() => onSelectProduct(product)}
      style={{
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 12px 40px rgba(247,17,167,0.15)' : 'none',
        animationDelay: `${animDelay}ms`,
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
        <ProductImage
          images={product.images}
          alt={product.name}
          style={{ width: '100%', height: '100%' }}
        />
        {product.stock <= 2 && (
          <div style={{
            position: 'absolute', top: 8, right: 8,
            background: 'rgba(247,17,167,0.9)',
            color: '#fff', fontSize: 10, fontWeight: 700,
            padding: '2px 8px', letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            {product.stock === 0 ? 'Rupture' : `Plus que ${product.stock}`}
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
          {product.name}
        </div>
        {product.description && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {product.description}
          </div>
        )}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          <div>
            <span style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--pink)' }}>
              {product.price.toLocaleString('fr-DZ')}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>DZD</span>
          </div>
          <button
            className="btn btn-pink"
            style={{ padding: '6px 12px', fontSize: 12 }}
            onClick={e => { e.stopPropagation(); onAddToCart(product) }}
            disabled={product.stock === 0}
          >
            {inCart ? '✓ Ajouté' : <><ShoppingCart size={12} /> Ajouter</>}
          </button>
        </div>
      </div>
    </div>
  )
}
