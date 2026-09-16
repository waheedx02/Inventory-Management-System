import { useState } from 'react'
import { Layout } from './components/Layout'
import { PosPage } from './pages/Pos&Search'
import { ProductsList } from './pages/ProductsList'
import { Categories } from './pages/Categories'
import { OrderHistory } from './pages/OrderHistory'
import { Settings } from './pages/Settings'
import { Suppliers } from './pages/Suppliers'
import ReceiveStock from './pages/RecieveStock'
import { PurchaseHistory } from './pages/PurchaseHistory'
import ToastContainer from './components/Toast/ToastContainer'

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState('pos')

  return (
    <>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {activeTab === 'pos' && <PosPage />}
        {activeTab === 'products' && <ProductsList />}
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'orders' && <OrderHistory />}
        {activeTab === 'suppliers' && <Suppliers />}
        {activeTab === 'RecieveStock' && <ReceiveStock />}
        {activeTab === 'purchaseHistory' && <PurchaseHistory />}
        {activeTab === 'settings' && <Settings />}
      </Layout>
      <ToastContainer />
    </>
  )
}

export default App