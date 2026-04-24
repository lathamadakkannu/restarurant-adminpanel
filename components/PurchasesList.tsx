'use client'

import { Pencil, Trash2, Eye } from 'lucide-react'
import { Purchase } from '@/app/purchases/page'
import { formatDate } from '@/utils/date'

const formatEnumToDisplay = (enumValue: string): string => {
  if (!enumValue) return '-'

  return enumValue
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}


interface PurchasesListProps {
  purchases: Purchase[]
  loading: boolean
  onEdit: (purchase: Purchase) => void
  onDelete: (id: string) => void
}

export default function PurchasesList({
  purchases,
  loading,
  onEdit,
  onDelete,
}: PurchasesListProps) {

  const purchasesArray = Array.isArray(purchases) ? purchases : []

  const paymentStatusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    SUCCESS: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
    REFUND_REQUESTED: 'bg-orange-100 text-orange-800',
    REFUNDED: 'bg-purple-100 text-purple-800',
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

  if (purchasesArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <p className="text-gray-500">No purchases found. Add your first purchase!</p>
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
                Supplier
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Total Amount (₹)
              </th>
               {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
               Tax 
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Discount 
              </th> */}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Payment Status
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
            {purchasesArray.map((purchase) => (
              <tr key={purchase.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {purchase.supplierName}
                  </div>
                  {purchase.supplierContact && (
                    <div className="text-sm text-gray-500">
                      {purchase.supplierContact}
                    </div>
                  )}
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                    {purchase.totalAmount.toFixed(2)}
                </td>
                {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                {purchase.taxAmount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                  {purchase.discountAmount}
                </td> */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${paymentStatusColors[purchase.paymentStatus] || 'bg-gray-100 text-gray-800'
                      }`}
                  >
                    {formatEnumToDisplay(purchase.paymentStatus)}
                  </span>
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {purchase.paymentMethod ? (
                    formatEnumToDisplay(purchase.paymentMethod)
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(purchase.purchaseDate)}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(purchase)}
                      className="text-primary-600 hover:text-primary-900 transition-colors"
                      title="Edit purchase"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(purchase.id)}
                      className="text-red-600 hover:text-red-900 transition-colors"
                      title="Delete purchase"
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
