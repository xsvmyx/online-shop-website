import React, { useState, useEffect } from 'react'
import {
  X,
  Phone,
  MapPin,
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react'
import { supabase, getProductImageUrl } from '../../lib/supabase'
import type { Order, OrderItem, OrderStatus } from '../../types'

interface OrderDetailModalProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
  onStatusUpdated: (orderId: string, newStatus: OrderStatus) => void
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onStatusUpdated,
}) => {
  const [items, setItems] = useState<OrderItem[]>([])
  const [loadingItems, setLoadingItems] = useState(false)
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>('pending')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updateSuccess, setUpdateSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (order) {
      setCurrentStatus(order.status)
      fetchOrderItems(order.id)
      setUpdateSuccess(false)
      setError(null)
    }
  }, [order])

  const fetchOrderItems = async (orderId: string) => {
    setLoadingItems(true)
    try {
      const { data, error: err } = await supabase
        .from('order_items')
        .select(`
          id,
          order_id,
          product_id,
          product_name,
          quantity,
          unit_price,
          product:products (
            id,
            name,
            price,
            images
          )
        `)
        .eq('order_id', orderId)

      if (err) throw err
      // Format items
      setItems((data as any) || [])
    } catch (err: unknown) {
      console.error('Erreur chargement articles commande:', err)
    } finally {
      setLoadingItems(false)
    }
  }

  if (!isOpen || !order) return null

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setUpdatingStatus(true)
    setError(null)
    setUpdateSuccess(false)

    try {
      const { error: updErr } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id)

      if (updErr) throw updErr

      setCurrentStatus(newStatus)
      setUpdateSuccess(true)
      onStatusUpdated(order.id, newStatus)
    } catch (err: unknown) {
      setError((err as Error).message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const getStatusBadge = (st: OrderStatus) => {
    switch (st) {
      case 'faite':
        return {
          label: 'Faite (Traitée / Livrée)',
          color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        }
      case 'canceled':
        return {
          label: 'Annulée',
          color: 'bg-red-500/15 text-red-400 border-red-500/30',
        }
      case 'pending':
      default:
        return {
          label: 'En attente',
          color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        }
    }
  }

  const badge = getStatusBadge(currentStatus)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl shadow-2xl overflow-hidden z-10 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-[#261b6e] bg-slate-50 dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#38b0e0]/10 dark:bg-[#38b0e0]/20 border border-[#38b0e0]/30 flex items-center justify-center text-[#38b0e0]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
                  Détail de la Commande
                </h2>
                <span
                  className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${badge.color}`}
                >
                  {badge.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                ID: {order.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Status Quick Changer */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Modifier le Statut
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sélectionnez l'étape d'avancement pour ce client
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('pending')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentStatus === 'pending'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-white/20'
                }`}
              >
                En attente
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('faite')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentStatus === 'faite'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-white/20'
                }`}
              >
                Faite (Traitée)
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('canceled')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentStatus === 'canceled'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-white/20'
                }`}
              >
                Annulée
              </button>
            </div>
          </div>

          {updateSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Statut mis à jour avec succès dans Supabase !
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          {/* Customer Info Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Informations Destinataire
              </h4>
              <div>
                <p className="text-xs text-slate-400">Nom du client</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {order.customer_name}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Numéro de Téléphone</p>
                <a
                  href={`tel:${order.customer_phone}`}
                  className="text-sm font-semibold text-[#38b0e0] hover:underline flex items-center gap-1.5 mt-0.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {order.customer_phone}
                </a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Livraison & Date
              </h4>
              <div>
                <p className="text-xs text-slate-400">Adresse de livraison</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-start gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 shrink-0 text-[#f711a7] mt-0.5" />
                  <span>{order.customer_address || 'Non spécifiée (Livraison standard)'}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Date de la commande</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {new Date(order.created_at).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Ordered Articles Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4 text-[#f711a7]" /> Articles de la commande (
              {items.length})
            </h4>

            {loadingItems ? (
              <div className="py-8 flex items-center justify-center gap-2 text-slate-400 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-[#38b0e0]" /> Chargement des
                articles...
              </div>
            ) : items.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 text-center text-xs text-slate-400">
                Aucun article détaillé trouvé pour cette commande.
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-semibold uppercase">
                    <tr>
                      <th className="py-3 px-4">Article</th>
                      <th className="py-3 px-4 text-center">Quantité</th>
                      <th className="py-3 px-4 text-right">Prix Unitaire</th>
                      <th className="py-3 px-4 text-right">Sous-Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {items.map((item) => {
                      const productName =
                        item.product?.name ||
                        item.product_name ||
                        (item.product_id ? `Produit #${item.product_id.slice(0, 8)}` : 'Article commandé')
                      const rawThumb =
                        item.product?.images && item.product.images.length > 0
                          ? item.product.images[0]
                          : null
                      const productThumb = getProductImageUrl(rawThumb)
                      const subtotal = item.quantity * item.unit_price

                      return (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              {productThumb ? (
                                <img
                                  src={productThumb}
                                  alt={productName}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                  }}
                                  className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-400">
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                </div>
                              )}
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {productName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-slate-800 dark:text-slate-200">
                            x{item.quantity}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-300">
                            {Number(item.unit_price).toFixed(2)} DZD
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                            {subtotal.toFixed(2)} DZD
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Total Summary */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0d063a] to-[#120a48] border border-white/10 flex items-center justify-between text-white">
            <span className="text-sm font-semibold tracking-wide">Montant Total Facturé</span>
            <span className="text-2xl font-extrabold text-[#38b0e0] font-['Outfit']">
              {Number(order.total_amount).toFixed(2)} DZD
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-[#261b6e] bg-slate-50 dark:bg-white/[0.02] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-white text-xs font-semibold transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}
