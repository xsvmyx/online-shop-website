import React, { useState, useEffect, useMemo } from 'react'
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  AlertTriangle,
  Loader2,
  Package,
  CheckCircle2,
  LayoutGrid,
  List,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react'
import { supabase, getProductImageUrl } from '../../lib/supabase'
import type { Product } from '../../types'
import { ProductModal } from './ProductModal'

const ProductImageThumb: React.FC<{
  images?: string[] | null
  alt: string
  className?: string
  iconSize?: string
}> = ({ images, alt, className = 'w-full h-full object-cover', iconSize = 'w-5 h-5' }) => {
  const [hasError, setHasError] = useState(false)
  const firstImage = images && images.length > 0 ? images[0] : null
  const resolvedUrl = firstImage ? getProductImageUrl(firstImage) : null

  if (!resolvedUrl || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100 dark:bg-white/5">
        <ImageIcon className={iconSize} />
      </div>
    )
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  )
}


export const ProductsView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & display (persisted view mode)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(() => {
    const saved = localStorage.getItem('store_admin_products_view_mode')
    return saved === 'grid' || saved === 'table' ? saved : 'table'
  })
  const [sortBy, setSortBy] = useState<'recent' | 'price_asc' | 'price_desc' | 'stock'>('recent')

  useEffect(() => {
    localStorage.setItem('store_admin_products_view_mode', viewMode)
  }, [viewMode])

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productToEdit, setProductToEdit] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [productDetail, setProductDetail] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchErr } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchErr) throw fetchErr
      setProducts(data || [])
    } catch (err: unknown) {
      setError((err as Error).message || 'Impossible de charger les produits.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter((prod) => {
      const q = searchQuery.toLowerCase().trim()
      if (!q) return true
      return (
        prod.name.toLowerCase().includes(q) ||
        (prod.description && prod.description.toLowerCase().includes(q))
      )
    })

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price
        case 'price_desc':
          return b.price - a.price
        case 'stock':
          return a.stock - b.stock
        case 'recent':
        default:
          return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
      }
    })

    return result
  }, [products, searchQuery, sortBy])

  // Statistics
  const totalStockCount = useMemo(() => products.reduce((acc, p) => acc + (p.stock || 0), 0), [products])
  const outOfStockCount = useMemo(() => products.filter((p) => p.stock <= 0).length, [products])
  const totalCatalogueValue = useMemo(
    () => products.reduce((acc, p) => acc + (p.price || 0) * (p.stock || 0), 0),
    [products]
  )

  const handleDeleteProduct = async () => {
    if (!productToDelete) return
    setDeleting(true)
    try {
      const { error: delErr } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete.id)

      if (delErr) throw delErr

      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id))
      setProductToDelete(null)
    } catch (err: unknown) {
      alert(`Erreur de suppression : ${(err as Error).message}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Produits
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#f711a7]/10 text-[#f711a7] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {products.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Articles enregistrés</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Unités en Stock
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#38b0e0]/10 text-[#38b0e0] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {totalStockCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Articles physiques disponibles</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ruptures de stock
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {outOfStockCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {outOfStockCount > 0 ? 'Nécessite un réapprovisionnement' : 'Inventaire à jour'}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Valeur du Stock
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <span className="font-bold text-xs">€</span>
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {totalCatalogueValue.toLocaleString('fr-FR', {
              style: 'currency',
              currency: 'EUR',
            })}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Valorisation marchande</p>
        </div>
      </div>

      {/* Control Bar: Search, Filters, Add Button */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom ou description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#f711a7]"
          />
        </div>

        {/* View mode & Sorting */}
        <div className="flex items-center flex-wrap gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:border-[#38b0e0]"
          >
            <option value="recent">Tri : Plus récents</option>
            <option value="price_asc">Prix : Croissant</option>
            <option value="price_desc">Prix : Décroissant</option>
            <option value="stock">Stock : Plus faible</option>
          </select>

          {/* Toggle View mode */}
          <div className="flex items-center p-1 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-xl transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-white/10 text-[#f711a7] shadow-sm'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'
              }`}
              title="Vue en tableau"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-xl transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-white/10 text-[#f711a7] shadow-sm'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'
              }`}
              title="Vue en cartes"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={fetchProducts}
            className="p-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
            title="Rafraîchir"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Add Product Button */}
          <button
            onClick={() => {
              setProductToEdit(null)
              setIsModalOpen(true)
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f711a7] to-[#d60e90] text-white text-xs font-bold shadow-lg shadow-[#f711a7]/30 hover:shadow-[#f711a7]/50 active:scale-95 transition-all ml-auto md:ml-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Produit</span>
          </button>
        </div>
      </div>

      {/* Product Content State */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#f711a7]" />
          <p className="text-sm text-slate-400">Chargement des produits...</p>
        </div>
      ) : error ? (
        <div className="p-8 rounded-3xl bg-red-500/10 border border-red-500/20 text-center">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-red-300">{error}</p>
          <button
            onClick={fetchProducts}
            className="mt-3 px-4 py-2 rounded-xl bg-red-500/20 text-red-200 text-xs font-semibold hover:bg-red-500/30 transition-colors"
          >
            Réessayer
          </button>
        </div>
      ) : filteredAndSortedProducts.length === 0 ? (
        <div className="py-20 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] text-center p-8">
          <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Aucun produit trouvé
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `Aucun résultat pour "${searchQuery}". Essayez un autre mot-clé.`
              : 'Commencez par ajouter votre premier produit au catalogue.'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => {
                setProductToEdit(null)
                setIsModalOpen(true)
              }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f711a7] text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Ajouter un produit
            </button>
          )}
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="rounded-3xl border border-slate-200 dark:border-[#261b6e] bg-white dark:bg-[#0e073c] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-white/[0.02] border-b border-slate-200 dark:border-[#261b6e] text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                <tr>
                  <th className="py-4 px-6">Produit</th>
                  <th className="py-4 px-6">Prix</th>
                  <th className="py-4 px-6">Stock</th>
                  <th className="py-4 px-6">Date d'ajout</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                {filteredAndSortedProducts.map((product) => {
                  const isOutOfStock = product.stock <= 0
                  const isLowStock = product.stock > 0 && product.stock <= 5

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Product image & details */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 shrink-0 flex items-center justify-center">
                            <ProductImageThumb
                              images={product.images}
                              alt={product.name}
                              iconSize="w-5 h-5"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {product.description || 'Aucune description'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">
                        {Number(product.price).toFixed(2)} €
                      </td>

                      {/* Stock Badge */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isOutOfStock
                              ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                              : isLowStock
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                          }`}
                        >
                          {isOutOfStock
                            ? 'Rupture (0)'
                            : `${product.stock} en stock`}
                        </span>
                      </td>

                      {/* Created date */}
                      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400">
                        {product.created_at
                          ? new Date(product.created_at).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setProductDetail(product)}
                            className="p-2 rounded-xl text-slate-400 hover:text-[#38b0e0] hover:bg-[#38b0e0]/10 transition-colors"
                            title="Aperçu rapide"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setProductToEdit(product)
                              setIsModalOpen(true)
                            }}
                            className="p-2 rounded-xl text-slate-400 hover:text-[#f711a7] hover:bg-[#f711a7]/10 transition-colors"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setProductToDelete(product)}
                            className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredAndSortedProducts.map((product) => {
            const isOutOfStock = product.stock <= 0

            return (
              <div
                key={product.id}
                className="group rounded-3xl border border-slate-200 dark:border-[#261b6e] bg-white dark:bg-[#0e073c] overflow-hidden shadow-sm hover:shadow-md hover:border-[#f711a7]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Image container */}
                  <div className="relative aspect-square w-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                    <ProductImageThumb
                      images={product.images}
                      alt={product.name}
                      iconSize="w-10 h-10"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Stock pill */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-md ${
                          isOutOfStock
                            ? 'bg-red-900/80 text-white'
                            : 'bg-emerald-900/80 text-white'
                        }`}
                      >
                        {isOutOfStock ? 'Épuisé' : `${product.stock} dispo`}
                      </span>
                    </div>

                    {/* Quick action buttons on hover */}
                    <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setProductToEdit(product)
                          setIsModalOpen(true)
                        }}
                        className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-[#f711a7] transition-colors"
                        title="Modifier"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setProductToDelete(product)}
                        className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-red-600 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4">
                    <h4 className="font-bold text-slate-900 dark:text-white truncate">
                      {product.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {product.description || 'Pas de description renseignée.'}
                    </p>
                  </div>
                </div>

                {/* Footer price & detail */}
                <div className="p-4 pt-0 border-t border-slate-100 dark:border-white/5 mt-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Prix
                    </span>
                    <span className="text-base font-extrabold text-[#38b0e0]">
                      {Number(product.price).toFixed(2)} €
                    </span>
                  </div>
                  <button
                    onClick={() => setProductDetail(product)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#38b0e0] hover:text-[#38b0e0] transition-colors"
                  >
                    Détails
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productToEdit={productToEdit}
        onProductSaved={fetchProducts}
      />

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setProductToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl p-6 shadow-2xl z-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
              Confirmer la suppression
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Êtes-vous sûr de vouloir supprimer définitivement le produit{' '}
              <strong className="text-slate-900 dark:text-white font-semibold">
                "{productToDelete.name}"
              </strong>{' '}
              ? Cette action est irréversible.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                disabled={deleting}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-lg shadow-red-600/30 flex items-center gap-2 transition-all disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Suppression...</span>
                  </>
                ) : (
                  <span>Confirmer la suppression</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Quick View Modal */}
      {productDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setProductDetail(null)}
          />
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl p-6 shadow-2xl z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Fiche Produit : {productDetail.name}
              </h3>
              <button
                onClick={() => setProductDetail(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Images */}
            {productDetail.images && productDetail.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {productDetail.images.map((img, i) => {
                  const resolved = getProductImageUrl(img) || img
                  return (
                    <img
                      key={i}
                      src={resolved}
                      alt={productDetail.name}
                      onError={(e) => {
                        e.currentTarget.src = '/image.png'
                      }}
                      className="w-full h-36 object-cover rounded-xl border border-slate-200 dark:border-white/10"
                    />
                  )
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                Aucune image disponible
              </div>
            )}

            <div className="mt-4 space-y-2 text-sm">
              <p className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Description :</span>{' '}
                {productDetail.description || 'Non renseignée'}
              </p>
              <div className="flex gap-4 pt-2">
                <div>
                  <span className="text-xs text-slate-400 block">Prix unitaire</span>
                  <span className="text-lg font-bold text-[#f711a7]">
                    {Number(productDetail.price).toFixed(2)} €
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Stock actuel</span>
                  <span className="text-lg font-bold text-[#38b0e0]">
                    {productDetail.stock} unités
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  const toEdit = productDetail
                  setProductDetail(null)
                  setProductToEdit(toEdit)
                  setIsModalOpen(true)
                }}
                className="px-4 py-2 rounded-xl bg-[#f711a7] text-white text-xs font-bold"
              >
                Éditer ce produit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
