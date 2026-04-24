'use client'

import { useState, useEffect } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Expense } from '@/app/expenses/page'
import { formatDate } from '@/utils/date'
import { getAllExpenseTypes } from '@/app/services/api'

interface ExpensesListProps {
  expenses: Expense[]
  loading: boolean
  onEdit: (expense: Expense) => void
  onDelete: (id: number) => void
}

interface ExpenseType {
  id: number
  typeName: string
  expenseCategoryId: number
  description?: string
  activeStatus: boolean
}

const formatEnumToDisplay = (enumValue: string): string => {
  if (!enumValue) return '-'
  return enumValue
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export default function ExpensesList({
  expenses,
  loading,
  onEdit,
  onDelete,
}: ExpensesListProps) {
  const [expenseTypes, setExpenseTypes] = useState<ExpenseType[]>([])
  const expensesArray = Array.isArray(expenses) ? expenses : []

  useEffect(() => {
    const fetchExpenseTypes = async () => {
      try {
        const types = await getAllExpenseTypes()
        console.log('Fetched expense types:', types)
        setExpenseTypes(Array.isArray(types) ? types : [])
      } catch (error) {
        console.error('Error fetching expense types:', error)
      }
    }
    fetchExpenseTypes()
  }, [])

  useEffect(() => {
    if (expensesArray.length > 0) {
      console.log('Expenses data:', expensesArray)
      console.log('First expense details:', expensesArray[0])
    }
  }, [expensesArray])

  const getExpenseTypeName = (expenseTypeId: number): string => {
    const type = expenseTypes.find(t => t.id === expenseTypeId)
    return type ? type.typeName : `Type #${expenseTypeId}`
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (expensesArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <p className="text-gray-500">No expenses found. Add your first expense!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Vendor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Total Amount (₹)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Expense Types
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Payment Method
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {expensesArray.map((expense) => {
              const expenseDetails = (expense as any).expenseTypeDetail || expense.expenseTypeDetails || []
              
              // Create comma-separated list of expense type names
              const expenseTypeNames = expenseDetails.length > 0 
                ? expenseDetails.map((detail: any) => getExpenseTypeName(detail.expenseTypeId)).join(', ')
                : '-'
              
              return (
                <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {expense.vendorName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                   
                     {expense.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {expenseTypeNames}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {expense.paymentMethod ? formatEnumToDisplay(expense.paymentMethod) : <span className="text-gray-400">-</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(expense.expenseDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(expense)}
                        className="text-primary-600 hover:text-primary-900 transition-colors"
                        title="Edit expense"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(expense.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                        title="Delete expense"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
