import React, { useEffect, useState, useMemo } from 'react'
import { Search, SlidersHorizontal, ShoppingCart, ArrowUpDown, Package, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ProductImage } from './ProductImage'
import type { Product, CartItem } from '../types'

interface Props {
  onAddToCart: (product: Product) => void
  cart: CartItem[]
  onSelectProduct: (product: Product) => void
}

type SortKey = 'price_asc' | 'price_desc' | 'newest' | 'name_asc'

const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'newest',    label: 'Les plus récents' },
  { key: 'price_asc', label: 'Prix croissant' },
  { key: 'price_desc',label: 'Prix décroissant' },
  { key: 'name_asc',  label: 'Nom A→Z' },
]

export const ShopView: React.FC<Props> = ({ onAddToCart, cart, onSelectProduct }) => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('newest')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState<number>(50000)
  const [showFilters, setShowFilters] = useState(false)
  const [globalMax, setGlobalMax] = useState(50000)

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .then(({ data }) => {
        const prods = data || []
        setProducts(prods)
        if (prods.length) {
          const m = Math.max(...prods.map(p => p.price))
          setGlobalMax(m)
          setMaxPrice(m)
        }
        setLoading(false)
      })
  }, [])

  const filtered = useMemo(() => {
    let result = [...products]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      )
    }

    if (inStockOnly) result = result.filter(p => p.stock > 0)
    result = result.filter(p => p.price <= maxPrice)

    result.sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price
      if (sort === 'price_desc') return b.price - a.price
      if (sort === 'name_asc') return a.name.localeCompare(b.name)
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    })

    return result
  }, [products, search, sort, inStockOnly, maxPrice])

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {/* ── Toolbar ─────────────────────────────────── */}
      <div
        className="toolbar-padding"
        style={{
          padding: '20px 32px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: 12,
          position: 'sticky', top: 0, zIndex: 5,
          background: 'var(--bg-surface)',
          transition: 'background-color 0.3s ease',
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Search */}
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortKey)}
            className="input"
            style={{ width: 'auto', paddingRight: 28, cursor: 'pointer' }}
          >
            {sortOptions.map(o => (
              <option key={o.key} value={o.key} style={{ background: 'var(--bg-elevated)' }}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Filters toggle */}
          <button
            className="btn btn-ghost"
            onClick={() => setShowFilters(f => !f)}
            style={{
              padding: '10px 14px',
              borderColor: showFilters ? 'var(--cyan)' : 'var(--border)',
              color: showFilters ? 'var(--cyan)' : undefined,
            }}
          >
            <SlidersHorizontal size={14} />
            Filtres
          </button>
        </div>

        {/* Collapsible filter bar */}
        {showFilters && (
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center',
            paddingTop: 12, borderTop: '1px solid var(--border)',
            animation: 'fadeIn 0.2s ease',
          }}>
            {/* Price filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Prix max: <strong style={{ color: 'var(--pink)' }}>{maxPrice.toLocaleString('fr-DZ')} DZD</strong>
              </span>
              <input
                type="range"
                min={0}
                max={globalMax || 50000}
                step={500}
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                style={{ cursor: 'pointer', accentColor: 'var(--pink)', width: 140 }}
              />
            </div>

            {/* In stock toggle */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={e => setInStockOnly(e.target.checked)}
                style={{ accentColor: 'var(--cyan)', cursor: 'pointer' }}
              />
              En stock uniquement
            </label>

            {/* Reset */}
            {(search || inStockOnly || maxPrice < globalMax) && (
              <button
                onClick={() => {
                  setSearch('')
                  setInStockOnly(false)
                  setMaxPrice(globalMax)
                }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', fontSize: 12, textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Products grid ────────────────────────────── */}
      <div className="section-padding" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {filtered.length} {filtered.length === 1 ? 'produit' : 'produits'}
          </span>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="card skeleton" style={{ height: 320 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
            <Package size={48} strokeWidth={1} style={{ marginBottom: 12, opacity: 0.5 }} />
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)' }}>Aucun produit trouvé</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Essayez de modifier votre recherche ou vos filtres</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {filtered.map((product, idx) => (
              <ShopCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
                cartQty={cart.find(c => c.product.id === product.id)?.quantity || 0}
                animDelay={idx * 40}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Shop Card ─────────────────────────────────────────────── */
interface CardProps {
  product: Product
  onAddToCart: (p: Product) => void
  onSelectProduct: (p: Product) => void
  cartQty: number
  animDelay?: number
}

const ShopCard: React.FC<CardProps> = ({ product, onAddToCart, onSelectProduct, cartQty, animDelay = 0 }) => {
  const [hovered, setHovered] = useState(false)
  const outOfStock = product.stock === 0

  return (
    <div
      className="card animate-fade-up"
      onClick={() => onSelectProduct(product)}
      style={{
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s',
        transform: hovered ? 'translateY(-4px)' : 'none',
        borderColor: hovered ? 'rgba(247,17,167,0.35)' : undefined,
        boxShadow: hovered ? '0 16px 48px rgba(247,17,167,0.12)' : 'none',
        animationDelay: `${animDelay}ms`,
        opacity: outOfStock ? 0.6 : 1,
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
        <ProductImage
          images={product.images}
          alt={product.name}
          style={{ width: '100%', height: '100%', transition: 'transform 0.4s ease', transform: hovered ? 'scale(1.05)' : 'scale(1)' }}
        />
        {/* Stock badge */}
        <div style={{
          position: 'absolute', top: 10, left: 10,
          background: outOfStock ? 'rgba(0,0,0,0.8)' : product.stock <= 3 ? 'rgba(247,17,167,0.9)' : 'rgba(13,5,53,0.85)',
          color: outOfStock ? '#999' : '#fff',
          fontSize: 10, fontWeight: 700,
          padding: '3px 8px', letterSpacing: '0.05em',
          textTransform: 'uppercase',
          backdropFilter: 'blur(4px)',
        }}>
          {outOfStock ? 'Rupture de stock' : product.stock <= 3 ? `Plus que ${product.stock}` : `Stock: ${product.stock}`}
        </div>
        {cartQty > 0 && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            background: 'var(--cyan)',
            color: '#fff', fontSize: 10, fontWeight: 700,
            padding: '3px 8px',
          }}>
            {cartQty} dans le panier
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
          {product.name}
        </div>
        {product.description && (
          <div style={{
            fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.55,
            overflow: 'hidden', display: '-webkit-box',
            WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          }}>
            {product.description}
          </div>
        )}

        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <div style={{ marginBottom: 10 }}>
            <span style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--pink)' }}>
              {product.price.toLocaleString('fr-DZ')}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 5 }}>DZD</span>
          </div>

          <button
            className="btn btn-pink"
            style={{
              width: '100%', justifyContent: 'center',
              fontSize: 13, padding: '9px',
              background: outOfStock ? 'var(--bg-elevated)' : cartQty > 0 ? 'var(--cyan-dim)' : undefined,
              cursor: outOfStock ? 'not-allowed' : 'pointer',
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (!outOfStock) onAddToCart(product)
            }}
            disabled={outOfStock}
          >
            {outOfStock ? (
              'Indisponible'
            ) : cartQty > 0 ? (
              <>✓ Dans le panier ({cartQty})</>
            ) : (
              <><ShoppingCart size={14} /> Ajouter au panier</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
