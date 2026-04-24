'use client'

import { Pencil, Trash2, Eye, Package } from 'lucide-react'
import { PurchaseItemMaster } from '@/app/purchase-items/page'

interface PurchaseItemsListProps {
  items: PurchaseItemMaster[]
  loading: boolean
  onEdit: (item: PurchaseItemMaster) => void
  onDelete: (id: string) => void
}

export default function PurchaseItemsList({
  items,
  loading,
  onEdit,
  onDelete,
}: PurchaseItemsListProps) {
  // Ensure items is always an array
  const itemsArray = Array.isArray(items) ? items : []

  // Category color mapping for visual distinction
  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Vegetables': 'bg-green-100 text-green-800',
      'Fruits': 'bg-orange-100 text-orange-800',
      'Dairy': 'bg-blue-100 text-blue-800',
      'Meat': 'bg-red-100 text-red-800',
      'Seafood': 'bg-cyan-100 text-cyan-800',
      'Grains': 'bg-yellow-100 text-yellow-800',
      'Rice': 'bg-amber-100 text-amber-800',
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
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

  if (itemsArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Purchase Items</h3>
        <p className="text-gray-500">No purchase items found. Add your first item to get started!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
     
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Item Name
              </th>
              {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th> */}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Unit
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Default Price (₹)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Preferred Supplier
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
            {itemsArray.map((item, index) => (
              <tr 
                key={item.id} 
                className={`hover:bg-gray-50 transition-colors ${
                  !item.isActive ? 'bg-gray-50 opacity-75' : ''
                }`}
              >
                {/* Item Code */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <span className="text-sm font-mono font-medium text-gray-900">
                      {item.itemCode || '-'}
                    </span>
                  </div>
                </td>

                {/* Item Name & Description */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {item.itemName}
                    </span>
                    {/* {item.description && (
                      <span className="text-xs text-gray-500 truncate max-w-xs" title={item.description}>
                        {item.description}
                      </span>
                    )} */}
                  </div>
                </td>

                {/* Category */}
                {/* <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(item.category)}`}>
                    {item.category}
                  </span>
                </td> */}

                {/* Unit */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-900 font-medium uppercase">
                    {item.unit}
                  </span>
                </td>

                {/* Default Price */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-gray-900">
                      {item.defaultUnitPrice ? item.defaultUnitPrice.toFixed(2) : '0.00'}
                    </span>
                    {/* <span className="text-xs text-gray-500">
                      per {item.unit}
                    </span> */}
                  </div>
                </td>

                {/* Preferred Supplier */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-700">
                    {item.preferredSupplier || '-'}
                  </span>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {item.isActive ? (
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
                      onClick={() => onEdit(item)}
                      className="p-2 text-primary-600 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Edit Item"
                      aria-label={`Edit ${item.itemName}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Item"
                      aria-label={`Delete ${item.itemName}`}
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
