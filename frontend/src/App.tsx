import React, { useState, useCallback, useEffect } from 'react'
import { ClientSidebar } from './components/ClientSidebar'
import { ClientHeader } from './components/ClientHeader'
import { HomeView } from './components/HomeView'
import { ShopView } from './components/ShopView'
import { ContactView } from './components/ContactView'
import { CartDrawer } from './components/CartDrawer'
import { ProductDetailModal } from './components/ProductDetailModal'
import type { CartItem, Product } from './types'

type Tab = 'home' | 'shop' | 'contact'

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isDark, setIsDark] = useState(true)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Apply theme on <html> so all CSS variables cascade globally
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  // Init theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark')
  }, [])

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0)

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id)
      if (existing) {
        const newQty = Math.min(existing.quantity + 1, product.stock)
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: newQty } : i)
      }
      return [...prev, { product, quantity: 1 }]
    })
  }, [])

  const updateQty = useCallback((productId: string, qty: number) => {
    setCart(prev => prev.map(i => i.product.id === productId ? { ...i, quantity: qty } : i))
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  return (
    <div style={{ display: 'flex', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <ClientSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        cartCount={totalItems}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(c => !c)}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <ClientHeader
          activeTab={activeTab}
          cartCount={totalItems}
          onCartOpen={() => setCartOpen(true)}
          isDark={isDark}
          onToggleTheme={() => setIsDark(d => !d)}
          onOpenMobile={() => setIsMobileMenuOpen(true)}
        />

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeTab === 'home' && (
            <HomeView
              onAddToCart={addToCart}
              cart={cart}
              onNavigateShop={() => setActiveTab('shop')}
              onSelectProduct={setSelectedProduct}
            />
          )}
          {activeTab === 'shop' && (
            <ShopView
              onAddToCart={addToCart}
              cart={cart}
              onSelectProduct={setSelectedProduct}
            />
          )}
          {activeTab === 'contact' && <ContactView />}
        </main>
      </div>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onClearCart={clearCart}
      />

      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        inCart={selectedProduct ? cart.some(i => i.product.id === selectedProduct.id) : false}
      />
    </div>
  )
}
