import React, { useState, useEffect } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Package,
  Image as ImageIcon,
  Check,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { getProductImageUrl } from '../lib/supabase'
import type { Product } from '../types'

interface Props {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onAddToCart: (product: Product) => void
  inCart: boolean
}

export const ProductDetailModal: React.FC<Props> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  inCart,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [imgLoadError, setImgLoadError] = useState<Record<number, boolean>>({})

  // Reset image index when opening with a new product
  useEffect(() => {
    setActiveImageIndex(0)
    setImgLoadError({})
  }, [product, isOpen])

  // Keyboard navigation (Escape to close, Left/Right arrows to browse images)
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        handlePrevImage()
      } else if (e.key === 'ArrowRight') {
        handleNextImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, product, activeImageIndex])

  if (!isOpen || !product) return null

  const images = product.images && product.images.length > 0 ? product.images : []
  const hasImages = images.length > 0

  const handlePrevImage = () => {
    if (!hasImages) return
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const handleNextImage = () => {
    if (!hasImages) return
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  const currentRawUrl = hasImages ? images[activeImageIndex] : null
  const currentImageUrl = currentRawUrl ? getProductImageUrl(currentRawUrl) : null
  const isCurrentImgError = imgLoadError[activeImageIndex]

  const isOutOfStock = product.stock <= 0
  const isLowStock = product.stock > 0 && product.stock <= 3

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        background: 'rgba(7, 2, 39, 0.8)',
        backdropFilter: 'blur(8px)',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Modal Dialog */}
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 820,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-elevated)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 8,
                height: 8,
                background: 'var(--pink)',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
              }}
            >
              Détails du Produit
            </span>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              padding: 4,
              borderRadius: 2,
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-muted)')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 24,
            padding: 24,
            overflowY: 'auto',
          }}
        >
          {/* Left: Image Carousel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Main Stage */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 320,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {hasImages && currentImageUrl && !isCurrentImgError ? (
                <img
                  src={currentImageUrl}
                  alt={product.name}
                  onError={() => setImgLoadError((prev) => ({ ...prev, [activeImageIndex]: true }))}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    padding: 12,
                    transition: 'transform 0.3s ease',
                  }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    color: 'var(--text-muted)',
                  }}
                >
                  <ImageIcon size={48} />
                  <span style={{ fontSize: 12 }}>Aucune image disponible</span>
                </div>
              )}

              {/* Prev / Next controls */}
              {hasImages && images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handlePrevImage()
                    }}
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 36,
                      height: 36,
                      background: 'rgba(7, 2, 39, 0.75)',
                      border: '1px solid var(--border)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      backdropFilter: 'blur(4px)',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--cyan)')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--border)')}
                    title="Image précédente"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleNextImage()
                    }}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 36,
                      height: 36,
                      background: 'rgba(7, 2, 39, 0.75)',
                      border: '1px solid var(--border)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      backdropFilter: 'blur(4px)',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--cyan)')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--border)')}
                    title="Image suivante"
                  >
                    <ChevronRight size={20} />
                  </button>

                  {/* Counter badge */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      right: 10,
                      background: 'rgba(7, 2, 39, 0.8)',
                      padding: '3px 10px',
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                      fontFamily: 'monospace',
                    }}
                  >
                    {activeImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails strip */}
            {hasImages && images.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  overflowX: 'auto',
                  paddingBottom: 4,
                }}
              >
                {images.map((img, idx) => {
                  const url = getProductImageUrl(img)
                  const isActive = idx === activeImageIndex
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      style={{
                        width: 56,
                        height: 56,
                        flexShrink: 0,
                        background: 'var(--bg-elevated)',
                        border: isActive ? '2px solid var(--pink)' : '1px solid var(--border)',
                        padding: 2,
                        cursor: 'pointer',
                        overflow: 'hidden',
                        opacity: isActive ? 1 : 0.6,
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) (e.currentTarget as HTMLElement).style.opacity = '1'
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) (e.currentTarget as HTMLElement).style.opacity = '0.6'
                      }}
                    >
                      <img
                        src={url || undefined}
                        alt={`Aperçu ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right: Product Details & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              {/* Badges */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                {isOutOfStock ? (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '3px 8px',
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#ef4444',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Rupture de stock
                  </span>
                ) : isLowStock ? (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '3px 8px',
                      background: 'var(--pink-glow)',
                      color: 'var(--pink)',
                      border: '1px solid var(--pink)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Plus que {product.stock} restants
                  </span>
                ) : (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '3px 8px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: '#10b981',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      textTransform: 'uppercase',
                    }}
                  >
                    En stock ({product.stock})
                  </span>
                )}
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 22,
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  lineHeight: 1.25,
                }}
              >
                {product.name}
              </h2>

              <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span
                  style={{
                    fontSize: 28,
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    color: 'var(--pink)',
                  }}
                >
                  {product.price.toLocaleString('fr-DZ')}
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>DZD</span>
              </div>
            </div>

            {/* Description */}
            <div
              style={{
                padding: '14px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 2,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--cyan)',
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
                Description
              </div>
              <p
                style={{
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-line',
                }}
              >
                {product.description || 'Aucune description fournie pour ce produit.'}
              </p>
            </div>

            {/* Guarantees */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <Truck size={14} color="var(--cyan)" />
                Livraison à domicile partout en Algérie (48 wilayas)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <ShieldCheck size={14} color="var(--pink)" />
                Paiement sécurisé à la réception du colis
              </div>
            </div>

            {/* Action button */}
            <div style={{ marginTop: 'auto', paddingTop: 12 }}>
              <button
                className="btn btn-pink"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product)}
              >
                {inCart ? (
                  <>
                    <Check size={16} /> Dans votre panier (Ajouter encore)
                  </>
                ) : (
                  <>
                    <ShoppingCart size={16} /> Ajouter au panier
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
