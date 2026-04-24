'use client'

import { useState, useEffect } from 'react'
import ExpenseTypesList from '@/components/ExpenseTypesList'
import ExpenseTypeForm from '@/components/ExpenseTypeForm'
import ConfirmModal from '@/components/ConfirmModal'
import Alert from '@/components/Alert'
import Pagination from '@/utils/pagination/pagination'
import { Plus } from 'lucide-react'
import { ITEMS_PER_PAGE } from '@/utils/constants'
import {
  getAllExpenseTypes,
  deleteExpenseType,
  getAllExpenseCategories
} from '../services/api'

export interface ExpenseType {
  id: string
  typeName: string
  description: string
  expenseCategoryId: number
  category?: string
  activeStatus: boolean
  createdDate?: string
  modifiedDate?: string
}

export interface ExpenseCategory {
  id: number
  name: string
  activeStatus: boolean
}

export default function ExpenseTypesPage() {
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [expenseTypes, setExpenseTypes] = useState<ExpenseType[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [editingTypeId, setEditingTypeId] = useState<number | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  const itemsPerPage = ITEMS_PER_PAGE

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const categoriesData = await fetchCategories()
      await fetchExpenseTypes(categoriesData)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('Failed to load data. Please refresh the page.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const data = await getAllExpenseCategories()
      const activeCategories = data.filter((cat: ExpenseCategory) => cat.activeStatus)
      setCategories(activeCategories)
      return activeCategories
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      setCategories([])
      return []
    }
  }

  const fetchExpenseTypes = async (categoriesData?: ExpenseCategory[]) => {
    try {
      const data = await getAllExpenseTypes()
      const categoriesToUse = categoriesData || categories
      
      const mapped = data.map((type: any) => {
        const categoryName = categoriesToUse.find(
          c => c.id === type.expenseCategoryId
        )?.name || 'Other'
        
        return {
          id: String(type.id),
          typeName: type.typeName,
          description: type.description || '',
          expenseCategoryId: type.expenseCategoryId,
          category: categoryName,
          activeStatus: type.activeStatus,
          createdDate: type.createdDate,
          modifiedDate: type.modifiedDate,
        }
      })
      
      setExpenseTypes(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error('Failed to fetch expense types:', err)
      setExpenseTypes([])
    }
  }

  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentTypes = expenseTypes.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(expenseTypes.length / itemsPerPage)

  const handleAdd = () => {
    setEditingTypeId(null)
    setShowForm(true)
  }

  const handleEdit = (type: ExpenseType) => {
    setEditingTypeId(Number(type.id))
    setShowForm(true)
  }

  const handleDeleteClick = (id: string) => {
    setDeleteId(id)
    setShowConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      await deleteExpenseType(Number(deleteId))
      await loadData()
      showAlert('Expense type deleted successfully', 'success')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Failed to delete expense type'
      showAlert(errorMessage, 'error')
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
    setEditingTypeId(null)
    loadData()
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

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Expense Types</h1>
          <p className="text-gray-600 mt-1">Manage expense categories and types</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Add Expense Type
        </button>
      </div>

      {showForm && (
        <ExpenseTypeForm
          typeId={editingTypeId}
          categories={categories}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      <ExpenseTypesList
        types={currentTypes}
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

      <ConfirmModal
        open={showConfirm}
        title="Delete Expense Type"
        message="Are you sure you want to delete this expense type? This action cannot be undone."
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
