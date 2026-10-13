import React, { useState, useEffect, useMemo } from 'react'
import {
  ShoppingBag,
  Search,
  RefreshCw,
  Phone,
  Eye,
  Loader2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  TrendingUp,
  Trash2,
  Calendar,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Order, OrderStatus } from '../../types'
import { OrderDetailModal } from './OrderDetailModal'

type DateFilterType = 'all' | 'today' | '7days' | '30days' | 'custom'

export const OrdersView: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('pending')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc') // 'asc' = ordre chronologique

  // Persistent Date Filter state
  const [dateFilter, setDateFilter] = useState<DateFilterType>(() => {
    const saved = localStorage.getItem('store_admin_orders_date_filter')
    if (saved && ['all', 'today', '7days', '30days', 'custom'].includes(saved)) {
      return saved as DateFilterType
    }
    return 'all'
  })

  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    return localStorage.getItem('store_admin_orders_start_date') || ''
  })

  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    return localStorage.getItem('store_admin_orders_end_date') || ''
  })

  // Synchronize date filter to localStorage
  useEffect(() => {
    localStorage.setItem('store_admin_orders_date_filter', dateFilter)
  }, [dateFilter])

  useEffect(() => {
    localStorage.setItem('store_admin_orders_start_date', customStartDate)
  }, [customStartDate])

  useEffect(() => {
    localStorage.setItem('store_admin_orders_end_date', customEndDate)
  }, [customEndDate])

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null)
  const [deletingOrder, setDeletingOrder] = useState(false)

  const fetchOrders = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: true })

      if (err) throw err
      setOrders(data || [])
    } catch (err: unknown) {
      setError((err as Error).message || 'Impossible de récupérer les commandes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()

    // Watcher temps réel Supabase sur la table orders
    const channel = supabase
      .channel('orders-realtime-watcher')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new as Order
            setOrders((prev) => {
              // Vérifie si la commande n'est pas déjà présente
              if (prev.some((o) => o.id === newOrder.id)) return prev
              return [...prev, newOrder]
            })
          } else if (payload.eventType === 'UPDATE') {
            const updatedOrder = payload.new as Order
            setOrders((prev) =>
              prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
            )
            // Met à jour la modale si la commande actuellement ouverte est modifiée
            setSelectedOrder((prev) =>
              prev && prev.id === updatedOrder.id ? updatedOrder : prev
            )
          } else if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id: string }).id
            setOrders((prev) => prev.filter((o) => o.id !== deletedId))
            setSelectedOrder((prev) => (prev && prev.id === deletedId ? null : prev))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Filter and sort orders
  const filteredOrders = useMemo(() => {
    const now = new Date()

    const list = orders.filter((order) => {
      // 1. Status Filter
      const matchesStatus =
        statusFilter === 'all' ? true : order.status === statusFilter

      // 2. Search Filter
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.includes(q) ||
        (order.customer_address && order.customer_address.toLowerCase().includes(q)) ||
        order.id.toLowerCase().includes(q)

      // 3. Date Filter
      let matchesDate = true
      const orderDate = new Date(order.created_at)

      if (dateFilter === 'today') {
        matchesDate = orderDate.toDateString() === now.toDateString()
      } else if (dateFilter === '7days') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        matchesDate = orderDate >= sevenDaysAgo
      } else if (dateFilter === '30days') {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        matchesDate = orderDate >= thirtyDaysAgo
      } else if (dateFilter === 'custom') {
        if (customStartDate) {
          const start = new Date(customStartDate)
          start.setHours(0, 0, 0, 0)
          if (orderDate < start) matchesDate = false
        }
        if (customEndDate) {
          const end = new Date(customEndDate)
          end.setHours(23, 59, 59, 999)
          if (orderDate > end) matchesDate = false
        }
      }

      return matchesStatus && matchesSearch && matchesDate
    })

    return [...list].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime()
      const timeB = new Date(b.created_at).getTime()
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA
    })
  }, [orders, statusFilter, searchQuery, sortOrder, dateFilter, customStartDate, customEndDate])

  // Stats
  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'canceled')
        .reduce((acc, o) => acc + Number(o.total_amount || 0), 0),
    [orders]
  )
  const pendingCount = useMemo(() => orders.filter((o) => o.status === 'pending').length, [orders])
  const completedCount = useMemo(() => orders.filter((o) => o.status === 'faite').length, [orders])
  const canceledCount = useMemo(() => orders.filter((o) => o.status === 'canceled').length, [orders])

  const handleStatusUpdated = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    )
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null))
    }
  }

  const handleQuickStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const { error: updErr } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId)

      if (updErr) throw updErr

      handleStatusUpdated(orderId, newStatus)
    } catch (err: unknown) {
      alert(`Erreur de mise à jour : ${(err as Error).message}`)
    }
  }

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return
    setDeletingOrder(true)
    try {
      const { error: delErr } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderToDelete.id)

      if (delErr) throw delErr

      setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id))
      if (selectedOrder?.id === orderToDelete.id) {
        setSelectedOrder(null)
        setIsDetailOpen(false)
      }
      setOrderToDelete(null)
    } catch (err: unknown) {
      alert(`Erreur de suppression : ${(err as Error).message}`)
    } finally {
      setDeletingOrder(false)
    }
  }

  const renderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'faite':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Faite
          </span>
        )
      case 'canceled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            Annulée
          </span>
        )
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            En attente
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Commandes
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#38b0e0]/10 text-[#38b0e0] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {orders.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Reçues depuis la création</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              En Attente
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {pendingCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Nécessite un appel / traitement</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Traitées / Livrées
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {completedCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Statut 'faite'</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Revenu Validé
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#f711a7]/10 text-[#f711a7] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white font-['Outfit']">
            {totalRevenue.toLocaleString('fr-FR')} DZD
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Hors commandes annulées</p>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] space-y-3.5">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par client, téléphone ou ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#38b0e0]"
            />
          </div>

          {/* Status Tab Pills */}
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                statusFilter === 'all'
                  ? 'bg-gradient-to-r from-[#f711a7] to-[#d60e90] text-white shadow-md shadow-[#f711a7]/20'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Toutes ({orders.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                statusFilter === 'pending'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              En attente ({pendingCount})
            </button>
            <button
              onClick={() => setStatusFilter('faite')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                statusFilter === 'faite'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Faites ({completedCount})
            </button>
            <button
              onClick={() => setStatusFilter('canceled')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                statusFilter === 'canceled'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Annulées ({canceledCount})
            </button>
          </div>
        </div>

        {/* Second Row: Date Filter & Chronological Sort Controls */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-3">
          {/* Date Presets */}
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-1">
              <Calendar className="w-3.5 h-3.5 text-[#38b0e0]" /> Date :
            </span>

            <button
              onClick={() => setDateFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                dateFilter === 'all'
                  ? 'bg-[#38b0e0] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Toutes
            </button>
            <button
              onClick={() => setDateFilter('today')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                dateFilter === 'today'
                  ? 'bg-[#38b0e0] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Aujourd'hui
            </button>
            <button
              onClick={() => setDateFilter('7days')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                dateFilter === '7days'
                  ? 'bg-[#38b0e0] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              7 derniers jours
            </button>
            <button
              onClick={() => setDateFilter('30days')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                dateFilter === '30days'
                  ? 'bg-[#38b0e0] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              30 derniers jours
            </button>
            <button
              onClick={() => setDateFilter('custom')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                dateFilter === 'custom'
                  ? 'bg-[#38b0e0] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              Personnalisée
            </button>

            {/* Custom Date Pickers */}
            {dateFilter === 'custom' && (
              <div className="flex items-center gap-2 ml-1 animate-fadeIn">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#38b0e0]"
                  title="Date de début"
                />
                <span className="text-xs text-slate-400">à</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#38b0e0]"
                  title="Date de fin"
                />
                {(customStartDate || customEndDate) && (
                  <button
                    onClick={() => {
                      setCustomStartDate('')
                      setCustomEndDate('')
                    }}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    title="Effacer les dates"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sort Order & Refresh */}
          <div className="flex items-center gap-2 ml-auto">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium" title="Watcher actif : synchronisation en direct sans recharger">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>En direct</span>
            </div>

            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:border-[#38b0e0] transition-colors flex items-center gap-1.5"
              title="Basculer l'ordre de tri"
            >
              <span>{sortOrder === 'asc' ? 'Plus anciens d’abord' : 'Plus récents d’abord'}</span>
            </button>

            <button
              onClick={fetchOrders}
              className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
              title="Rafraîchir manuellement"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table Container */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38b0e0]" />
          <p className="text-sm text-slate-400">Chargement des commandes...</p>
        </div>
      ) : error ? (
        <div className="p-8 rounded-3xl bg-red-500/10 border border-red-500/20 text-center">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-red-300">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-3 px-4 py-2 rounded-xl bg-red-500/20 text-red-200 text-xs font-semibold hover:bg-red-500/30 transition-colors"
          >
            Réessayer
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-20 rounded-3xl bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] text-center p-8">
          <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Aucune commande trouvée
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `Aucune commande ne correspond à "${searchQuery}".`
              : dateFilter !== 'all'
              ? 'Aucune commande ne correspond à la période sélectionnée.'
              : 'Les nouvelles commandes soumises par les clients apparaîtront ici en temps réel.'}
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 dark:border-[#261b6e] bg-white dark:bg-[#0e073c] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-white/[0.02] border-b border-slate-200 dark:border-[#261b6e] text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                <tr>
                  <th className="py-4 px-6">Client</th>
                  <th className="py-4 px-6">Téléphone & Adresse</th>
                  <th className="py-4 px-6">Montant Total</th>
                  <th className="py-4 px-6">Statut</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group"
                  >
                    {/* Customer */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#38b0e0]/20 to-[#f711a7]/20 border border-[#38b0e0]/30 flex items-center justify-center font-bold text-xs text-slate-800 dark:text-white shrink-0">
                          {order.customer_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {order.customer_name}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono truncate max-w-[120px]">
                            #{order.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Phone & Address */}
                    <td className="py-4 px-6">
                      <div>
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38b0e0] hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {order.customer_phone}
                        </a>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px] mt-0.5">
                          {order.customer_address || 'Adresse standard'}
                        </p>
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-4 px-6">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {Number(order.total_amount).toFixed(2)} DZD
                      </span>
                    </td>

                    {/* Status with quick selector */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {renderStatusBadge(order.status)}

                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleQuickStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="text-[11px] font-medium py-1 px-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 focus:outline-none focus:border-[#38b0e0] cursor-pointer"
                        >
                          <option value="pending">En attente</option>
                          <option value="faite">Faite</option>
                          <option value="canceled">Annulée</option>
                        </select>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedOrder(order)
                            setIsDetailOpen(true)
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#38b0e0] hover:border-[#38b0e0]/40 transition-colors"
                          title="Voir les détails"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Détails</span>
                        </button>

                        <button
                          onClick={() => setOrderToDelete(order)}
                          className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-red-500 hover:border-red-500/30 hover:bg-red-500/10 transition-colors"
                          title="Supprimer la commande"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Order Confirmation Modal */}
      {orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOrderToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl p-6 shadow-2xl z-10 text-center animate-scaleUp">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
              Supprimer la commande
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Êtes-vous sûr de vouloir supprimer définitivement la commande de{' '}
              <strong className="text-slate-900 dark:text-white font-semibold">
                {orderToDelete.customer_name}
              </strong>{' '}
              (Montant: {Number(orderToDelete.total_amount).toFixed(2)} DZD) ?
            </p>
            <p className="text-xs text-red-400/90 mt-1">
              Cette action supprimera également tous les articles associés.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                disabled={deletingOrder}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteOrder}
                disabled={deletingOrder}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-lg shadow-red-600/30 flex items-center gap-2 transition-all disabled:opacity-60"
              >
                {deletingOrder ? (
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

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false)
          setSelectedOrder(null)
        }}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  )
}
