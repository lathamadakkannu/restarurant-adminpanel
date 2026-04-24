'use client'

import { useState, useEffect } from 'react'
import ExpensesList from '@/components/ExpensesList'
import ExpenseForm from '@/components/ExpenseForm'
import { Plus } from 'lucide-react'
import { deleteExpense, getAllExpenses } from '../services/api'
import Pagination from '@/utils/pagination/pagination'
import { ITEMS_PER_PAGE } from '@/utils/constants'

export interface Expense {
  id: number
  vendorName: string
  expenseDate: string
  amount: number
  paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'BANK_TRANSFER'
  createdDate: string
  modifiedDate: string
  expenseTypeDetails?: ExpenseTypeDetail[]
}

export interface ExpenseTypeDetail {
  id?: number
  expenseTypeId: number
  expenseTypeName?: string
  quantity: number
  description: string
  activeStatus: boolean
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = ITEMS_PER_PAGE
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      setLoading(true)
      const data = await getAllExpenses()
      setExpenses(Array.isArray(data) ? data : [])
      setCurrentPage(0) // Reset to first page on fetch
    } catch (error) {
      console.error('Error fetching expenses:', error)
      setExpenses([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingExpense(null)
    setShowForm(true)
  }

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingExpense(null)
    fetchExpenses()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
      return
    }

    try {
      await deleteExpense(id)
      fetchExpenses()
    } catch (error) {
      console.error('Error deleting expense:', error)
      alert('Failed to delete expense. Please try again.')
    }
  }

  // Pagination calculations
  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentExpenses = expenses.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(expenses.length / itemsPerPage)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-600 mt-1">Manage expense and vendor records</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-md hover:shadow-lg"
        >
          <Plus className="h-5 w-5" />
          Add Expense
        </button>
      </div>

      {showForm && (
        <ExpenseForm
          expenseId={editingExpense ? editingExpense.id : null}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      <ExpensesList
        expenses={currentExpenses}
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
