'use client'

import { useState, useEffect } from 'react'
import MenuItemsList from '@/components/MenuItemsList'
import MenuItemForm from '@/components/MenuItemForm'
import ConfirmModal from '@/components/ConfirmModal'
import Alert from '@/components/Alert'
import SearchInput from '@/components/SearchInput' // Add this import
import { Plus } from 'lucide-react'
import { getAllMenuItems, deleteMenuItem } from '../services/api'
import { ITEMS_PER_PAGE } from '@/utils/constants'
import Pagination from '@/utils/pagination/pagination'

export interface MenuItem {
  id: string
  name: string
  menuCode: string
  categoryId: number
  categoryName?: string
  basePrice: number
  offerPrice: number
  itemType: 'VEG' | 'NON_VEG'
  description: string
  kitchenSection: string
  isAvailable: boolean
  imageUrl?: string
  activeStatus: boolean
}

export default function MenuItemsPage() {
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [searchQuery, setSearchQuery] = useState('') // Add search state

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)

  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = ITEMS_PER_PAGE

  const [showForm, setShowForm] = useState(false)
  const [editingItemId, setEditingItemId] = useState<number | null>(null)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    fetchMenuItems()
  }, [])

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(0)
  }, [searchQuery])

  const fetchMenuItems = async () => {
    setLoading(true)
    try {
      const data = await getAllMenuItems()
      const mapped = data.map((item: any) => ({
        id: String(item.id),
        name: item.name,
        menuCode: item.menuCode,
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        basePrice: item.basePrice,
        offerPrice: item.offerPrice,
        itemType: item.itemType,
        description: item.description,
        kitchenSection: item.kitchenSection,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl,
        activeStatus: item.activeStatus,
      }))
      setMenuItems(mapped)
      setCurrentPage(0) 
    } catch (err) {
      console.error(err)
      setMenuItems([])
    } finally {
      setLoading(false)
    }
  }

  // Filter menu items based on search query
  const filteredMenuItems = menuItems.filter((item) => {
    if (!searchQuery) return true
    const searchLower = searchQuery.toLowerCase()
    return (
      item.name.toLowerCase().includes(searchLower) ||
      item.menuCode.toLowerCase().includes(searchLower)
    )
  })

  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentMenuItems = filteredMenuItems.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(filteredMenuItems.length / itemsPerPage)

  const handleAdd = () => {
    setEditingItemId(null)
    setShowForm(true)
  }

  const handleEdit = (item: MenuItem) => {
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
      await deleteMenuItem(Number(deleteId))
      fetchMenuItems()
      showAlert('Menu item deleted successfully', 'success')
    } catch (error) {
      showAlert('Failed to delete menu item', 'error')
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
    fetchMenuItems()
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
          <h1 className="text-3xl font-bold text-gray-900">Menu Items</h1>
          <p className="text-gray-600 mt-1">Manage your restaurant menu</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Add Menu Item
        </button>
      </div>

      {/* Search Input */}
      <div className="mb-6">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name or menu code..."
          className=""
        />
      </div>

      {/* Form */}
      {showForm && (
        <MenuItemForm
          itemId={editingItemId}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      {/* Menu Items List */}
      <MenuItemsList
        items={currentMenuItems}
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
        title="Delete Menu Item"
        message="Are you sure you want to delete this menu item?"
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
