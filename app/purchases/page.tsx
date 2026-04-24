'use client'

import { useState, useEffect } from 'react'
import PurchasesList from '@/components/PurchasesList'
import PurchaseForm from '@/components/PurchaseForm'
import { Plus } from 'lucide-react'
import { deletePurchase, getAllPurchases } from '../services/api'
import Pagination from '@/utils/pagination/pagination'
import { ITEMS_PER_PAGE } from '@/utils/constants'


export interface Purchase {
  id: string
  purchaseNumber: string
  supplierName: string
  supplierContact: string
  purchaseDate: string
  totalAmount: number
  taxAmount: number
  discountAmount: number
  paymentStatus: 'pending' | 'partial' | 'paid'
  paymentMethod: string 
  notes?: string
  createdBy?: string
  items?: PurchaseItem[]
}

export interface PurchaseItem {
  id?: string
  itemName: string
  itemCode?: string
  category: string
  categoryId?: number
  purchaseItemId?: number
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [loading, setLoading] = useState(true)

   const [currentPage, setCurrentPage] = useState(0)
    const itemsPerPage = ITEMS_PER_PAGE;

  const [showForm, setShowForm] = useState(false)
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null)

  useEffect(() => {
    fetchPurchases()
  }, [])

  const fetchPurchases = async () => {
    try {
      setLoading(true)
      const data = await getAllPurchases()
      setPurchases(Array.isArray(data) ? data : [])
         setCurrentPage(0) 
    } catch (error) {
      console.error('Error fetching purchases:', error)
      setPurchases([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingPurchase(null)
    setShowForm(true)
  }

  const handleEdit = (purchase: Purchase) => {
    setEditingPurchase(purchase)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingPurchase(null)
    fetchPurchases()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this purchase? This action cannot be undone.')) {
      return
    }

    try {
      await deletePurchase(Number(id))
      fetchPurchases()
    } catch (error) {
      console.error('Error deleting purchase:', error)
      alert('Failed to delete purchase. Please try again.')
    }
  }

  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentPurchases = purchases.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(purchases.length / itemsPerPage)


  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Purchases</h1>
          <p className="text-gray-600 mt-1">Manage purchase and inventory records</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-md hover:shadow-lg"
        >
          <Plus className="h-5 w-5" />
          Add Purchase
        </button>
      </div>

      {showForm && (
        <PurchaseForm
          purchaseId={editingPurchase ? Number(editingPurchase.id) : null} 
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      <PurchasesList
        purchases={currentPurchases}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {pageCount > 1 && (
        <Pagination
          currentPage={currentPage}
          pageCount={pageCount}
          setCurrentPage={setCurrentPage}
          disabled={loading}
        />
      )}

    </div>
  )
}
