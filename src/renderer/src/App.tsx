import { useState } from 'react'
import { Layout } from './components/Layout'
import { PosPage } from './pages/Pos&Search'
import { ProductsList } from './pages/ProductsList'
import { Categories } from './pages/Categories'
import { OrderHistory } from './pages/OrderHistory'
import { Settings } from './pages/Settings'
import { Suppliers } from './pages/Suppliers'

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState('pos')

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'pos' && <PosPage />}
      {activeTab === 'products' && <ProductsList />}
      {activeTab === 'categories' && <Categories />}
      {activeTab === 'orders' && <OrderHistory />}
      {activeTab === 'settings' && <Settings />}
      {activeTab === 'suppliers' && <Suppliers />}
    </Layout>
  )
}

export default App