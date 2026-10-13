export interface Product {
  id: string
  name: string
  description?: string | null
  price: number
  stock: number
  images?: string[] | null
  created_at?: string
}

export interface CartItem {
  product: Product
  quantity: number
}
