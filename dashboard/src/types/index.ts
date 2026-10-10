export interface Product {
  id: string
  name: string
  description?: string | null
  price: number
  stock: number
  images?: string[] | null
  created_at?: string
}

export type OrderStatus = 'pending' | 'canceled' | 'faite'

export interface OrderItem {
  id: string
  order_id: string
  product_id?: string | null
  product_name?: string | null
  quantity: number
  unit_price: number
  product?: {
    id?: string
    name: string
    price?: number
    images?: string[] | null
  } | null
}

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  customer_address?: string | null
  total_amount: number
  status: OrderStatus
  created_at: string
  order_items?: OrderItem[]
}
