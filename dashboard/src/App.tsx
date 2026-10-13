import React, { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LoginPage } from './components/auth/LoginPage'
import { Sidebar, type TabType } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { ProductsView } from './components/products/ProductsView'
import { OrdersView } from './components/orders/OrdersView'
import { EmptySlotView } from './components/placeholder/EmptySlotView'
import { SupportView } from './components/support/SupportView'
import { supabase } from './lib/supabase'
import { Loader2 } from 'lucide-react'

const DashboardContent: React.FC = () => {
  const { session, loading } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('products')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Badge counts
  const [productCount, setProductCount] = useState<number>(0)
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0)

  // Load badge counts
  useEffect(() => {
    if (!session) return

    const loadCounts = async () => {
      try {
        const { count: pCount } = await supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
        if (pCount !== null && pCount !== undefined) {
          setProductCount(pCount)
        }

        const { count: oCount } = await supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending')
        if (oCount !== null && oCount !== undefined) {
          setPendingOrdersCount(oCount)
        }
      } catch (err) {
        console.error('Erreur chargement badges:', err)
      }
    }

    loadCounts()

    // Watcher temps réel pour actualiser les compteurs automatiquement
    const channel = supabase
      .channel('app-badges-watcher')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          loadCounts()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          loadCounts()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session])

  // 1. Loading state while checking persistent session
  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#070227] text-white">
        <div className="relative mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#f711a7] to-[#38b0e0] p-[2px] animate-pulse">
            <div className="w-full h-full bg-[#070227] rounded-[14px] p-2 flex items-center justify-center">
              <img src="/image.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#38b0e0]">
          <Loader2 className="w-4 h-4 animate-spin text-[#f711a7]" />
          <span>Vérification de la session admin...</span>
        </div>
      </div>
    )
  }

  // 2. Protected Route: If not logged in, render LoginPage
  if (!session) {
    return <LoginPage />
  }

  // 3. Authenticated: Render Main Dashboard Layout
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#070227] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        productCount={productCount}
        pendingOrdersCount={pendingOrdersCount}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sticky Header */}
        <Header
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'products' && <ProductsView />}
          {activeTab === 'orders' && <OrdersView />}
          {activeTab === 'empty_slot' && <EmptySlotView />}
          {activeTab === 'support' && <SupportView />}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DashboardContent />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
