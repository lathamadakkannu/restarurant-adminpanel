'use client'

import { Pencil, Trash2, Receipt } from 'lucide-react'
import { ExpenseType } from '@/app/expense-types/page'

interface ExpenseTypesListProps {
  types: ExpenseType[]
  loading: boolean
  onEdit: (type: ExpenseType) => void
  onDelete: (id: string) => void
}

export default function ExpenseTypesList({
  types,
  loading,
  onEdit,
  onDelete,
}: ExpenseTypesListProps) {
  const typesArray = Array.isArray(types) ? types : []

  // const getCategoryColor = (category: string) => {
  //   const colors: { [key: string]: string } = {
  //     'Raw Materials': 'bg-purple-100 text-purple-800',
  //     'Utilities': 'bg-blue-100 text-blue-800',
  //     'Staff Salary': 'bg-green-100 text-green-800',
  //     'Maintenance & Cleaning': 'bg-orange-100 text-orange-800',
  //     'Marketing': 'bg-pink-100 text-pink-800',
  //   }
  //   return colors[category] || 'bg-gray-100 text-gray-800'
  // }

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

  if (typesArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <Receipt className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Expense Types</h3>
        <p className="text-gray-500">No expense types found. Add your first expense type to get started!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
      {/* Table Header with Count */}
  
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {typesArray.map((type) => (
              <tr 
                key={type.id} 
                className={`hover:bg-gray-50 transition-colors ${
                  !type.activeStatus ? 'bg-gray-50 opacity-75' : ''
                }`}
              >
                {/* Type Name */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {type.typeName}
                    </span>
                  </div>
                </td>

                {/* Category */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-gray-900">
                    {type.category}
                  </span>
                </td>

                {/* Description */}
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-700">
                    {type.description || '-'}
                  </span>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {type.activeStatus ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                      Inactive
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(type)}
                      className="p-2 text-primary-600 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Edit Expense Type"
                      aria-label={`Edit ${type.typeName}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(type.id)}
                      className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Expense Type"
                      aria-label={`Delete ${type.typeName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
