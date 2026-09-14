import { useState } from 'react'
import { Layout } from './components/Layout'
import { PosPage } from './pages/Pos&Search'
import { ProductsList } from './pages/ProductsList'
import { Categories } from './pages/Categories'
import { OrderHistory } from './pages/OrderHistory'
import { DatabaseSettings } from './components/Settings/DatabaseSettings'

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState('pos')

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'pos' && <PosPage />}
      {activeTab === 'products' && <ProductsList />}
      {activeTab === 'categories' && <Categories />}
      {activeTab === 'orders' && <OrderHistory />}
      {activeTab === 'settings' && <DatabaseSettings />}
    </Layout>
  )
}

export default App