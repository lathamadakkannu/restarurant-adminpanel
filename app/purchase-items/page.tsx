"use client"

import { useState, useEffect } from 'react'
import PurchaseItemsList from '@/components/PurchaseItemsList'
import { Plus } from 'lucide-react'
import { 
  getAllPurchaseItems, 
  deletePurchaseItem, 
  getAllPurchaseCategories 
} from '../services/api'
import PurchaseItemForm from '@/components/PurchaseItemForm'
import ConfirmModal from '@/components/ConfirmModal'
import Alert from '@/components/Alert'
import Pagination from '@/utils/pagination/pagination'
import { ITEMS_PER_PAGE } from '@/utils/constants'

export interface PurchaseItemMaster {
  id: string
  itemName: string
  itemCode: string
  categoryId: number
  category?: string
  unit: string
  defaultUnitPrice: number
  description: string
  preferredSupplier: string
  isActive: boolean
  createdDate?: string
  modifiedDate?: string
}

export interface Category {
  id: number
  name: string
  activeStatus: boolean
}

const units = ['KG', 'LITER', 'PIECE', 'BOX', 'PACKET', 'CASE', 'DOZEN', 'GRAM', 'ML']


export default function PurchaseItemsPage() {
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [items, setItems] = useState<PurchaseItemMaster[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [loading, setLoading] = useState(true)

    const [currentPage, setCurrentPage] = useState(0)
   const itemsPerPage = ITEMS_PER_PAGE;

  const [showForm, setShowForm] = useState(false)
  const [editingItemId, setEditingItemId] = useState<number | null>(null)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    fetchCategories()
    fetchItems()
  }, [])

    const fetchCategories = async () => {
    try {
      const data = await getAllPurchaseCategories()
      setCategories(data.filter((cat: Category) => cat.activeStatus)) 
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      setCategories([])
    }
  }


  const fetchItems = async () => {
    setLoading(true)
    try {
      const data = await getAllPurchaseItems()
      const mapped = data.map((item: any) => ({
        id: String(item.id),
        itemName: item.itemName,
        itemCode: item.itemCode || '',
        categoryId: item.categoryId,
        category: categories.find(c => c.id === item.categoryId)?.name || 'Other',
        unit: item.unit,
        defaultUnitPrice: item.defaultUnitPrice || 0,
        description: item.description || '',
        preferredSupplier: item.preferredSupplier || '',
        isActive: item.activeStatus,
      }))
      setItems(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error(err)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

    const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentItems = items.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(items.length / itemsPerPage)

  const handleAdd = () => {
    setEditingItemId(null)
    setShowForm(true)
  }

  const handleEdit = (item: PurchaseItemMaster) => {
    setEditingItemId(Number(item.id))
    setShowForm(true)
  }

  const handleDeleteClick = (id: string) => {
    setDeleteId(id)
    setShowConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      await deletePurchaseItem(Number(deleteId))
      fetchItems()
      showAlert('Purchase item deleted successfully', 'success')
    } catch (error) {
      showAlert('Failed to delete purchase item', 'error')
    } finally {
      setShowConfirm(false)
      setDeleteId(null)
    }
  }

  const handleCancelDelete = () => {
    setShowConfirm(false)
    setDeleteId(null)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingItemId(null)
    fetchItems()
  }

  return (
    <div className="p-8">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Purchase Items</h1>
          <p className="text-gray-600 mt-1">Manage inventory items for purchases</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg"
        >
          <Plus className="h-5 w-5" />
          Add Item
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <PurchaseItemForm
          itemId={editingItemId}
          categories={categories}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      {/* Items List */}
      <PurchaseItemsList
        items={currentItems} 
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      {pageCount > 1 && (
        <Pagination
          currentPage={currentPage}
          pageCount={pageCount}
          setCurrentPage={setCurrentPage}
          disabled={loading}
        />
      )}


      {/* Confirm Modal */}
      <ConfirmModal
        open={showConfirm}
        title="Delete Purchase Item"
        message="Are you sure you want to delete this purchase item? This action cannot be undone."
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
