import { Package } from 'lucide-react'
import type { Product } from '../ProductListPage/types'

interface ProductSelectProps {
  products: Product[]
  value: number | null
  onChange: (productId: number | null) => void
  disabled?: boolean
  excludeIds?: number[]
}

export function ProductSelect({
  products,
  value,
  onChange,
  disabled = false,
  excludeIds = []
}: ProductSelectProps): JSX.Element {
  const availableProducts = products.filter(
    (product) => !excludeIds.includes(product.id)
  )

  return (
    <div className="relative">
      <Package
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />

      <select
        value={value ?? ''}
        onChange={(event) => {
          const productId = event.target.value
            ? Number(event.target.value)
            : null

          onChange(productId)
        }}
        disabled={disabled}
        className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50"
      >
        <option value="">Select product...</option>

        {availableProducts.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
            {product.sku ? ` — ${product.sku}` : ''}
          </option>
        ))}
      </select>
    </div>
  )
}

export default ProductSelect