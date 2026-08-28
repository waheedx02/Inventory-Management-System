import { JSX, useEffect, useState } from 'react'

type Product = {
  id: string | number
  name: string
  price: number
  quantity: number
}

declare global {
  interface Window {
    api: {
      products: {
        getAll: () => Promise<Product[]>
      }
    }
  }
}

export function App(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])

  const fetchProducts = async (): Promise<void> => {
    try {
      const data = await window.api.products.getAll()
      setProducts(data)
    } catch (error) {
      console.error('Failed to load products:', error)
    }
  }

  useEffect(() => {
    let cancelled = false

    const loadProducts = async (): Promise<void> => {
      try {
        const data = await window.api.products.getAll()
        if (!cancelled) {
          setProducts(data)
        }
      } catch (error) {
        console.error('Failed to load products:', error)
      }
    }

    loadProducts()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div style={{ padding: '20px' }}>
      <h1>Inventory Products</h1>
      <button onClick={fetchProducts}>Refresh List</button>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            {p.name} - ${p.price} (Stock: {p.quantity})
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
