import { ReactNode } from 'react'
import {
  FiShoppingCart,
  FiPackage,
  FiTag,
  FiFileText,
  FiSettings,
  FiUsers
} from 'react-icons/fi'

interface LayoutProps {
  children: ReactNode
  activeTab: string
  setActiveTab: (tab: string) => void
}

const NAV_ITEMS = [
  { id: 'pos', label: 'POS & Search', icon: FiShoppingCart, color: 'text-indigo-500', activeBg: 'bg-indigo-50', activeText: 'text-indigo-700' },
  { id: 'products', label: 'Products', icon: FiPackage, color: 'text-emerald-500', activeBg: 'bg-emerald-50', activeText: 'text-emerald-700' },
  { id: 'categories', label: 'Categories', icon: FiTag, color: 'text-amber-500', activeBg: 'bg-amber-50', activeText: 'text-amber-700' },
  { id: 'orders', label: 'Order History', icon: FiFileText, color: 'text-sky-500', activeBg: 'bg-sky-50', activeText: 'text-sky-700' },
  { id: 'suppliers', label: 'Suppliers', icon: FiUsers, color: 'text-violet-500', activeBg: 'bg-violet-50', activeText: 'text-violet-700' },
  { id: 'RecieveStock', label: 'Recieve Stock', icon: FiFileText, color: 'text-rose-500', activeBg: 'bg-rose-50', activeText: 'text-rose-700' },
  { id: 'purchaseHistory', label: 'Purchase History', icon: FiFileText, color: 'text-sky-500', activeBg: 'bg-sky-50', activeText: 'text-sky-700' },
  { id: 'settings', label: 'Settings', icon: FiSettings, color: 'text-slate-500', activeBg: 'bg-slate-50', activeText: 'text-slate-700' },
]

export function Layout({ children, activeTab, setActiveTab }: LayoutProps): JSX.Element {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r border-slate-200 bg-white px-3 py-6 shrink-0">
        <div className="px-3 mb-6 pb-5 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
            <span className="text-[13px] font-bold tracking-[0.08em] text-white">
              ES
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="text-[13px] font-semibold leading-tight tracking-tight text-slate-900">
              Evolink Solutions
            </h1>
            <p className="mt-0.5 text-[11px] font-medium leading-tight text-slate-400">
              Inventory Management System
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon, color, activeBg, activeText }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? `${activeBg} ${activeText} font-medium`
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Icon size={16} className={isActive ? color : 'text-slate-400 group-hover:text-slate-600'} />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto px-3 flex items-center gap-2 text-xs text-slate-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Online
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <h2 className="text-sm font-medium text-slate-900 capitalize">{activeTab}</h2>
          <span className="text-xs text-slate-400 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric'
            })}
          </span>
        </header>

        <div className="flex-1 overflow-auto p-6 bg-slate-50">{children}</div>
      </main>
    </div>
  )
}