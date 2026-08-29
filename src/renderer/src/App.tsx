import React, { useState, useMemo, useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Search, Plus, Minus, Trash2, Home, Package, ClipboardList, Users,
  BarChart3, Settings, AlertTriangle, TrendingUp, UserPlus, Check,
  Coffee, Cookie, Smartphone, Apple, Sparkles, ChevronDown, CreditCard
} from 'lucide-react';

const FONT_DISPLAY = "'Space Grotesk', sans-serif";
const FONT_BODY = "'Inter', sans-serif";
const FONT_MONO = "'IBM Plex Mono', monospace";

interface Category {
  name: string;
  color: string;
  icon: LucideIcon;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
}

interface CartItem {
  id: number;
  name: string;
  sku: string;
  price: number;
  qty: number;
}

interface Confirmation {
  msg: string;
  amount: number;
}

interface NavItem {
  label: string;
  icon: LucideIcon;
}

const CATEGORIES: Category[] = [
  { name: 'Beverages', color: '#0F9E8E', icon: Coffee },
  { name: 'Snacks', color: '#E8843D', icon: Cookie },
  { name: 'Electronics', color: '#5B5FEE', icon: Smartphone },
  { name: 'Grocery', color: '#4CAF6D', icon: Apple },
  { name: 'Household', color: '#A855C9', icon: Sparkles },
];

const catColor = (name: string): string =>
  (CATEGORIES.find((c) => c.name === name) || {}).color || '#6B7280';

const catIcon = (name: string): LucideIcon =>
  (CATEGORIES.find((c) => c.name === name) || {}).icon || Package;

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: 'Colombian Roast Coffee 250g', sku: 'BEV-1042', category: 'Beverages', price: 8.49, stock: 42 },
  { id: 2, name: 'English Breakfast Tea 20ct', sku: 'BEV-1088', category: 'Beverages', price: 4.25, stock: 60 },
  { id: 3, name: 'Sparkling Water 12pk', sku: 'BEV-1120', category: 'Beverages', price: 6.99, stock: 5 },
  { id: 4, name: 'Orange Juice 1L', sku: 'BEV-1155', category: 'Beverages', price: 3.75, stock: 18 },
  { id: 5, name: 'Sea Salt Kettle Chips', sku: 'SNK-2011', category: 'Snacks', price: 3.29, stock: 33 },
  { id: 6, name: 'Almond Granola Bars 6pk', sku: 'SNK-2044', category: 'Snacks', price: 5.49, stock: 4 },
  { id: 7, name: 'Dark Chocolate 85% 100g', sku: 'SNK-2078', category: 'Snacks', price: 4.99, stock: 27 },
  { id: 8, name: 'Trail Mix 400g', sku: 'SNK-2099', category: 'Snacks', price: 6.25, stock: 0 },
  { id: 9, name: 'USB-C Cable 1.5m', sku: 'ELE-3010', category: 'Electronics', price: 9.99, stock: 51 },
  { id: 10, name: 'Wireless Mouse', sku: 'ELE-3055', category: 'Electronics', price: 19.99, stock: 14 },
  { id: 11, name: 'Bluetooth Earbuds', sku: 'ELE-3090', category: 'Electronics', price: 49.99, stock: 3 },
  { id: 12, name: 'Phone Charger 20W', sku: 'ELE-3121', category: 'Electronics', price: 14.99, stock: 22 },
  { id: 13, name: 'Organic Bananas 1kg', sku: 'GRO-4010', category: 'Grocery', price: 2.49, stock: 40 },
  { id: 14, name: 'Free-Range Eggs 12ct', sku: 'GRO-4033', category: 'Grocery', price: 5.99, stock: 25 },
  { id: 15, name: 'Whole Wheat Bread', sku: 'GRO-4067', category: 'Grocery', price: 3.49, stock: 8 },
  { id: 16, name: 'Extra Virgin Olive Oil 500ml', sku: 'GRO-4102', category: 'Grocery', price: 11.49, stock: 16 },
  { id: 17, name: 'Multi-Surface Cleaner', sku: 'HHD-5010', category: 'Household', price: 4.79, stock: 30 },
  { id: 18, name: 'Paper Towels 6 Roll', sku: 'HHD-5044', category: 'Household', price: 8.99, stock: 12 },
  { id: 19, name: 'Dish Soap 750ml', sku: 'HHD-5077', category: 'Household', price: 3.99, stock: 2 },
  { id: 20, name: 'Trash Bags 30ct', sku: 'HHD-5099', category: 'Household', price: 6.49, stock: 19 },
];

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: Home },
  { label: 'Inventory', icon: Package },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Customers', icon: Users },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
];

const fmt = (n: number): string => `$${n.toFixed(2)}`;

function TearEdge() {
  const teeth = 18;
  const w = 100 / teeth;
  let points = '0,0 ';
  for (let i = 0; i < teeth; i++) {
    points += `${i * w + w / 2},9 ${(i + 1) * w},0 `;
  }
  return (
    <svg
      viewBox="0 0 100 9"
      preserveAspectRatio="none"
      className="w-full h-[9px] block"
      style={{ filter: 'drop-shadow(0 2px 1px rgba(20,22,43,0.08))' }}
    >
      <polygon points={points} fill="#ffffff" />
    </svg>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  alert?: boolean;
}

function StatCard({ label, value, icon: Icon, color, alert }: StatCardProps) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl px-4 py-3.5 flex items-center gap-3 min-w-0">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}1A` }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-[#9AA0AE] truncate">{label}</p>
        <p
          className="text-base tabular-nums truncate"
          style={{ fontFamily: FONT_MONO, fontWeight: 600, color: alert ? '#E8A33D' : '#14162B' }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export default function InventoryDashboard() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [customerName, setCustomerName] = useState<string>('');
  const [showCustomerInput, setShowCustomerInput] = useState<boolean>(false);
  const [salesToday, setSalesToday] = useState<number>(1284.5);
  const [ordersToday, setOrdersToday] = useState<number>(42);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!confirmation) return undefined;
    const t = setTimeout(() => setConfirmation(null), 2600);
    return () => clearTimeout(t);
  }, [confirmation]);

  const cartMap = useMemo(() => {
    const m = new Map<number, number>();
    cart.forEach((item) => m.set(item.id, item.qty));
    return m;
  }, [cart]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, search, activeCategory]);

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.qty, 0), [cart]);
  const discountAmt = subtotal * (discountPct / 100);
  const taxable = subtotal - discountAmt;
  const tax = taxable * 0.08;
  const total = taxable + tax;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;

  function addToCart(product: Product): void {
    const inCart = cartMap.get(product.id) || 0;
    if (inCart >= product.stock) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: product.id, name: product.name, sku: product.sku, price: product.price, qty: 1 }];
    });
  }

  function changeQty(id: number, delta: number): void {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id !== id) return i;
          const product = products.find((p) => p.id === id);
          const max = product ? product.stock : i.qty;
          const nextQty = Math.min(max, Math.max(0, i.qty + delta));
          return { ...i, qty: nextQty };
        })
        .filter((i) => i.qty > 0)
    );
  }

  function removeItem(id: number): void {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function voidSale(): void {
    setCart([]);
    setDiscountPct(0);
  }

  function holdSale(): void {
    if (cart.length === 0) return;
    setConfirmation({ msg: 'Sale held', amount: total });
    setCart([]);
    setDiscountPct(0);
  }

  function chargeSale(): void {
    if (cart.length === 0) return;
    setProducts((prev) =>
      prev.map((p) => {
        const item = cart.find((i) => i.id === p.id);
        return item ? { ...p, stock: p.stock - item.qty } : p;
      })
    );
    setSalesToday((s) => s + total);
    setOrdersToday((o) => o + 1);
    setConfirmation({ msg: 'Sale complete', amount: total });
    setCart([]);
    setDiscountPct(0);
  }

  const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <div
      className="h-screen w-full flex overflow-hidden"
      style={{ background: '#F5F6F8', color: '#14162B', fontFamily: FONT_BODY }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');`}</style>

      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col" style={{ background: '#12142B' }}>
        <div className="px-5 pt-6 pb-5 flex items-center gap-2.5">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <line x1="3" y1="4" x2="3" y2="18" stroke="#0F9E8E" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="4" x2="8" y2="18" stroke="#0F9E8E" strokeWidth="2" strokeLinecap="round" />
            <line x1="13" y1="4" x2="13" y2="18" stroke="#0F9E8E" strokeWidth="2" strokeLinecap="round" />
            <line x1="18" y1="4" x2="18" y2="18" stroke="#0F9E8E" strokeWidth="2" strokeLinecap="round" />
            <line x1="1" y1="14" x2="20" y2="7" stroke="#0F9E8E" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-white text-lg tracking-tight" style={{ fontFamily: FONT_DISPLAY, fontWeight: 600 }}>
            Tally
          </span>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === 0;
            return (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E] ${
                  active ? 'text-white' : 'text-[#8A8DA8] hover:text-white hover:bg-white/5'
                }`}
                style={
                  active
                    ? {
                        background: 'linear-gradient(90deg, rgba(15,158,142,0.18), rgba(15,158,142,0.02))',
                        borderLeft: '2px solid #0F9E8E',
                      }
                    : { borderLeft: '2px solid transparent' }
                }
              >
                <Icon size={17} strokeWidth={2} />
                <span style={{ fontWeight: 500 }}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div
          className="px-4 py-4 mx-3 mb-4 rounded-lg flex items-center gap-3"
          style={{ background: 'rgba(255,255,255,0.04)' }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white shrink-0"
            style={{ background: '#0F9E8E', fontFamily: FONT_DISPLAY }}
          >
            AR
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm truncate" style={{ fontWeight: 500 }}>
              Amara Reyes
            </p>
            <p className="text-[#8A8DA8] text-xs truncate">Front counter</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="px-8 pt-6 pb-4">
          <h1 className="text-2xl" style={{ fontFamily: FONT_DISPLAY, fontWeight: 600 }}>
            Good afternoon, Amara
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {dateStr} · {timeStr}
          </p>
        </div>

        <div className="px-8 grid grid-cols-4 gap-4 pb-5">
          <StatCard label="Today's sales" value={fmt(salesToday)} icon={TrendingUp} color="#0F9E8E" />
          <StatCard label="Orders today" value={String(ordersToday)} icon={ClipboardList} color="#5B5FEE" />
          <StatCard
            label="Low stock"
            value={String(lowStockCount)}
            icon={AlertTriangle}
            color="#E8A33D"
            alert={lowStockCount > 0}
          />
          <StatCard label="Products" value={String(products.length)} icon={Package} color="#6B7280" />
        </div>

        <div className="px-8 pb-4">
          <div className="relative mb-3">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA0AE]" />
            <input
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder="Search products or SKU…"
              className="w-full bg-white border border-[#E5E7EB] rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F9E8E]/40 focus:border-[#0F9E8E]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES.map((c) => c.name)].map((name) => (
              <button
                key={name}
                onClick={() => setActiveCategory(name)}
                className="px-3.5 py-1.5 rounded-full text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E]"
                style={
                  activeCategory === name
                    ? { background: '#14162B', color: '#fff', fontWeight: 500 }
                    : { background: '#fff', color: '#6B7280', border: '1px solid #E5E7EB', fontWeight: 500 }
                }
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-[#9AA0AE] py-16">
              <Search size={28} className="mb-3 opacity-50" />
              <p className="text-sm">No products match &ldquo;{search}&rdquo;</p>
            </div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
              {filteredProducts.map((p) => {
                const inCart = cartMap.get(p.id) || 0;
                const available = p.stock - inCart;
                const Icon = catIcon(p.category);
                const color = catColor(p.category);
                const out = available <= 0;
                const low = available > 0 && available <= 5;
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    disabled={out}
                    className="group relative text-left bg-white border border-[#E5E7EB] rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                      style={{ background: `${color}1A` }}
                    >
                      <Icon size={17} style={{ color }} />
                    </div>
                    <p className="text-sm leading-snug mb-1 pr-4" style={{ fontWeight: 500 }}>
                      {p.name}
                    </p>
                    <p className="text-[11px] text-[#9AA0AE] mb-2.5" style={{ fontFamily: FONT_MONO }}>
                      {p.sku}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm" style={{ fontFamily: FONT_MONO, fontWeight: 600 }}>
                        {fmt(p.price)}
                      </span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded"
                        style={
                          out
                            ? { background: '#FDECEC', color: '#C0392B' }
                            : low
                            ? { background: '#FDF3E2', color: '#B4780C' }
                            : { background: '#EAF7EE', color: '#2E8B4F' }
                        }
                      >
                        {out ? 'Out of stock' : low ? `Low · ${available}` : `${available} left`}
                      </span>
                    </div>
                    {!out && (
                      <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#14162B] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus size={13} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Receipt / cart panel */}
      <aside className="w-[380px] shrink-0 flex flex-col py-6 pr-6">
        <div
          className="flex-1 flex flex-col bg-white rounded-t-xl shadow-[0_1px_3px_rgba(20,22,43,0.06)] overflow-hidden"
          style={{ transform: 'rotate(-0.3deg)' }}
        >
          <div className="px-5 pt-5 pb-4 text-center border-b border-dashed border-[#D8DBE0]">
            <p className="text-xs tracking-[0.2em] text-[#9AA0AE]" style={{ fontFamily: FONT_MONO }}>
              CURRENT SALE
            </p>
            <div className="mt-2">
              {showCustomerInput ? (
                <input
                  autoFocus
                  value={customerName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomerName(e.target.value)}
                  onBlur={() => setShowCustomerInput(false)}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && setShowCustomerInput(false)}
                  placeholder="Customer name"
                  className="text-sm text-center border-b border-[#14162B] focus:outline-none pb-0.5"
                />
              ) : (
                <button
                  onClick={() => setShowCustomerInput(true)}
                  className="inline-flex items-center gap-1.5 text-sm focus:outline-none"
                  style={{ fontWeight: 500 }}
                >
                  <UserPlus size={13} className="text-[#9AA0AE]" />
                  {customerName || 'Walk-in customer'}
                  <ChevronDown size={12} className="text-[#9AA0AE]" />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10">
                <svg width="30" height="30" viewBox="0 0 22 22" fill="none" className="mb-3 opacity-30">
                  <line x1="3" y1="4" x2="3" y2="18" stroke="#14162B" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="8" y1="4" x2="8" y2="18" stroke="#14162B" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="13" y1="4" x2="13" y2="18" stroke="#14162B" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="18" y1="4" x2="18" y2="18" stroke="#14162B" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="1" y1="14" x2="20" y2="7" stroke="#14162B" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <p className="text-sm text-[#9AA0AE]">No items yet</p>
                <p className="text-xs text-[#B8BBC5] mt-1">Tap a product to add it to the sale</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-snug truncate" style={{ fontWeight: 500 }}>
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#9AA0AE]" style={{ fontFamily: FONT_MONO }}>
                        {fmt(item.price)} each
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          onClick={() => changeQty(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-md border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F5F6F8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E]"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="text-xs w-5 text-center tabular-nums" style={{ fontFamily: FONT_MONO }}>
                          {item.qty}
                        </span>
                        <button
                          onClick={() => changeQty(item.id, 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-md border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F5F6F8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E]"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm tabular-nums" style={{ fontFamily: FONT_MONO, fontWeight: 600 }}>
                        {fmt(item.price * item.qty)}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove item"
                        className="mt-1.5 text-[#C0392B] hover:text-[#96271F] focus:outline-none"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-5 pt-3 pb-4 border-t border-dashed border-[#D8DBE0]">
            <div className="flex items-center justify-between text-xs text-[#6B7280] mb-1.5" style={{ fontFamily: FONT_MONO }}>
              <span>Subtotal</span>
              <span className="tabular-nums">{fmt(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B7280] mb-1.5">
              <span className="flex items-center gap-1.5">
                Discount
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPct}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                  className="w-10 border border-[#E5E7EB] rounded px-1 py-0.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-[#0F9E8E]"
                  style={{ fontFamily: FONT_MONO }}
                />
                %
              </span>
              <span className="tabular-nums" style={{ fontFamily: FONT_MONO }}>
                -{fmt(discountAmt)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B7280] mb-3" style={{ fontFamily: FONT_MONO }}>
              <span>Tax · 8%</span>
              <span className="tabular-nums">{fmt(tax)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg px-3 py-2.5 mb-4" style={{ background: '#EAF6F4' }}>
              <span className="text-sm" style={{ fontWeight: 600 }}>
                Total
              </span>
              <span
                className="text-lg tabular-nums"
                style={{ fontFamily: FONT_MONO, fontWeight: 700, color: '#0F9E8E' }}
              >
                {fmt(total)}
              </span>
            </div>

            <button
              onClick={chargeSale}
              disabled={cart.length === 0}
              className="w-full flex items-center justify-center gap-2 rounded-lg py-3 text-sm text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E] focus-visible:ring-offset-2"
              style={{ background: '#0F9E8E', fontWeight: 600 }}
            >
              <CreditCard size={16} />
              {cart.length > 0 ? `Charge ${fmt(total)}` : 'Charge'}
            </button>
            <div className="flex gap-2 mt-2">
              <button
                onClick={holdSale}
                disabled={cart.length === 0}
                className="flex-1 py-2 rounded-lg text-xs border border-[#E5E7EB] hover:bg-[#F5F6F8] disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E]"
                style={{ fontWeight: 500 }}
              >
                Hold sale
              </button>
              <button
                onClick={voidSale}
                disabled={cart.length === 0}
                className="flex-1 py-2 rounded-lg text-xs border border-[#E5E7EB] hover:bg-[#F5F6F8] disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9E8E]"
                style={{ fontWeight: 500, color: '#C0392B' }}
              >
                Void
              </button>
            </div>
          </div>
        </div>
        <TearEdge />

        {confirmation && (
          <div className="mt-3 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#14162B] text-white text-xs shadow-lg">
            <Check size={14} style={{ color: '#0F9E8E' }} />
            <span>
              {confirmation.msg} · <span style={{ fontFamily: FONT_MONO }}>{fmt(confirmation.amount)}</span>
            </span>
          </div>
        )}
      </aside>
    </div>
  );
}