import React, { useState, useEffect } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Package,
  Calendar,
  Tag,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { getProductImageUrl } from '../../lib/supabase'
import type { Product } from '../../types'

interface ProductDetailModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onEdit: (product: Product) => void
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onEdit,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [imgLoadError, setImgLoadError] = useState<Record<number, boolean>>({})

  // Reset index when opening with a new product
  useEffect(() => {
    setActiveImageIndex(0)
    setImgLoadError({})
  }, [product, isOpen])

  // Keyboard navigation (Escape to close, arrows to browse images)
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
  const isLowStock = product.stock > 0 && product.stock <= 5

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl shadow-2xl overflow-hidden z-10 my-6 animate-scaleUp">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f711a7]" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fiche Détaillée Produit
            </span>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
              #{product.id.slice(0, 8)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(product)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#f711a7] transition-colors"
              title="Modifier ce produit"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Modifier</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-h-[80vh] overflow-y-auto">
          {/* LEFT: Image Viewer / Carousel (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Main Stage */}
            <div className="relative aspect-square sm:aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#070227] border border-slate-200 dark:border-white/10 flex items-center justify-center group shadow-inner">
              {hasImages && currentImageUrl && !isCurrentImgError ? (
                <img
                  src={currentImageUrl}
                  alt={product.name}
                  onError={() =>
                    setImgLoadError((prev) => ({ ...prev, [activeImageIndex]: true }))
                  }
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                  <ImageIcon className="w-16 h-16 stroke-[1.5]" />
                  <p className="text-xs">Aucune image disponible</p>
                </div>
              )}

              {/* Prev / Next Carousel Controls (only if > 1 image) */}
              {hasImages && images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-2xl bg-black/60 hover:bg-[#f711a7] text-white backdrop-blur-md transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                    title="Image précédente"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-2xl bg-black/60 hover:bg-[#f711a7] text-white backdrop-blur-md transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                    title="Image suivante"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Counter Badge */}
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md text-white text-[11px] font-bold tracking-wider">
                    {activeImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {hasImages && images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1">
                {images.map((img, idx) => {
                  const thumbUrl = getProductImageUrl(img) || img
                  const isActive = idx === activeImageIndex

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        isActive
                          ? 'border-[#f711a7] ring-2 ring-[#f711a7]/30 scale-105'
                          : 'border-slate-200 dark:border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt={`Vignette ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Product Information (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Product Title */}
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-['Outfit'] leading-tight">
                  {product.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                      isOutOfStock
                        ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                        : isLowStock
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}
                  >
                    {isOutOfStock ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> Rupture de stock
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> En stock ({product.stock} unités)
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Price Tag Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Prix de vente
                  </span>
                  <span className="text-2xl font-extrabold text-[#f711a7] font-['Outfit']">
                    {Number(product.price).toFixed(2)} DZD
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Valeur du stock
                  </span>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    {(Number(product.price) * (product.stock || 0)).toFixed(2)} DZD
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Description du produit
                </span>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-h-48 overflow-y-auto">
                  {product.description ? (
                    <p className="whitespace-pre-line">{product.description}</p>
                  ) : (
                    <p className="italic text-slate-400 text-xs">
                      Aucune description renseignée pour ce produit.
                    </p>
                  )}
                </div>
              </div>

              {/* Meta details */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                  <span className="block text-[10px] uppercase text-slate-400 font-semibold mb-0.5">
                    Ajouté le
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#38b0e0]" />
                    {product.created_at
                      ? new Date(product.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '—'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                  <span className="block text-[10px] uppercase text-slate-400 font-semibold mb-0.5">
                    Total Photos
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Package className="w-3 h-3 text-[#f711a7]" />
                    {images.length} photo(s)
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                Fermer
              </button>
              <button
                onClick={() => onEdit(product)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f711a7] to-[#d60e90] text-white text-xs font-bold shadow-lg shadow-[#f711a7]/30 hover:shadow-[#f711a7]/50 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Modifier ce produit</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
