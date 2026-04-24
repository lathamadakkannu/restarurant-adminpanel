'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Package, Users, Calendar, Clock, DollarSign, ShoppingBag } from 'lucide-react'
import { getOrderById } from '@/app/services/api'
import Alert from './Alert'
import { formatDate } from '@/utils/date'

interface OrderMenuItem {
  id: number
  orderId: number
  menuItemId: number
  menuItemName: string
  menuCode: string
  itemType: 'VEG' | 'NON_VEG'
  quantity: number
  price: number
  subTotal: number
}

interface OrderDetails {
  id: number
  orderNumber: string
  createdById: number
  customerName: string | null
  phoneNumber: string | null
  orderType: string
  orderStatus: string
  tableOrderId: number
  sessionName: string | null
  tableIds: number[]
  tableNames: string[]
  subTotal: number
  gst: number | null
  serviceCharge: number | null
  totalAmount: number
  activeStatus: boolean
  createdDate: string
  modifiedDate: string
  orderMenuItems: OrderMenuItem[]
}

interface OrderFormProps {
  orderId: string
}

export default function OrderForm({ orderId }: OrderFormProps) {
  const router = useRouter()
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const fetchOrderDetails = async () => {
    try {
      setLoading(true)
      const data = await getOrderById(Number(orderId))
      setOrderDetails(data)
    } catch (err) {
      console.error('Error fetching order:', err)
      showAlert('Failed to load order details', 'error')
    } finally {
      setLoading(false)
    }
  }


  const getStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-300',
      PREPARING: 'bg-purple-100 text-purple-800 border-purple-300',
      READY: 'bg-green-100 text-green-800 border-green-300',
      DELIVERED: 'bg-green-100 text-green-800 border-green-300',
      COMPLETED: 'bg-gray-100 text-gray-800 border-gray-300',
      CANCELLED: 'bg-red-100 text-red-800 border-red-300',
    }
    return statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const getOrderTypeColor = (type: string) => {
    const typeColors: { [key: string]: string } = {
      TABLE: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      DINE_IN: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      TAKEAWAY: 'bg-orange-100 text-orange-800 border-orange-300',
      DELIVERY: 'bg-cyan-100 text-cyan-800 border-cyan-300',
    }
    return typeColors[type] || 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const getItemTypeBadge = (itemType: string) => {
    if (itemType === 'VEG') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
          VEG
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">
         NON-VEG
      </span>
    )
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!orderDetails) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800 text-lg font-medium">Order not found</p>
          <button
            onClick={() => router.push('/order')}
            className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    )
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
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/order')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
            <p className="text-gray-600 mt-1">{orderDetails.orderNumber}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <span
            className={`inline-flex px-4 py-2 text-sm font-semibold rounded-lg border ${getOrderTypeColor(
              orderDetails.orderType
            )}`}
          >
            {orderDetails.orderType.replace('_', ' ')}
          </span>
          <span
            className={`inline-flex px-4 py-2 text-sm font-semibold rounded-lg border ${getStatusColor(
              orderDetails.orderStatus
            )}`}
          >
            {orderDetails.orderStatus}
          </span>
        </div>
      </div>

      {/* Order Information Card */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Package className="h-5 w-5 text-primary-600" />
          Order Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Users className="h-5 w-5 text-gray-400 mt-1" />
            <div>
              <p className="text-sm text-gray-500">Customer</p>
              <p className="font-medium text-gray-900">
                {orderDetails.customerName || 'Walk-in Customer'}
              </p>
              {orderDetails.phoneNumber && (
                <p className="text-sm text-gray-600">{orderDetails.phoneNumber}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShoppingBag className="h-5 w-5 text-gray-400 mt-1" />
            <div>
              <p className="text-sm text-gray-500">Table / Session</p>
              <p className="font-medium text-gray-900">
                {orderDetails.tableNames.join(', ') || '-'}
              </p>
              {orderDetails.sessionName && (
                <p className="text-sm text-gray-600">{orderDetails.sessionName}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-gray-400 mt-1" />
            <div>
              <p className="text-sm text-gray-500">Created Date</p>
              <p className="font-medium text-gray-900">
                {formatDate(orderDetails.createdDate)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-gray-400 mt-1" />
            <div>
              <p className="text-sm text-gray-500">Last Modified</p>
              <p className="font-medium text-gray-900">
                {formatDate(orderDetails.modifiedDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Menu Items */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden mb-6">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary-600" />
            Order Items ({orderDetails.orderMenuItems.length})
          </h2>
        </div>

        {orderDetails.orderMenuItems.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">No items in this order</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Item Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Menu Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price (₹)
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subtotal (₹)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orderDetails.orderMenuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-gray-900">{item.menuItemName}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-xs text-gray-600 ">
                        {item.menuCode}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getItemTypeBadge(item.itemType)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                      {item.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-3 py-1 text-sm font-medium bg-primary-100 text-primary-800 rounded-full">
                        ×{item.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900">
                      {item.subTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-primary-600" />
          Order Summary
        </h2>
        <div className="space-y-3 max-w-md ml-auto">
          <div className="flex justify-between items-center pb-3 border-b border-gray-200">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">₹{orderDetails.subTotal.toFixed(2)}</span>
          </div>

          {orderDetails.gst !== null && orderDetails.gst > 0 && (
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600">GST</span>
              <span className="font-medium text-gray-900">₹{orderDetails.gst.toFixed(2)}</span>
            </div>
          )}

          {orderDetails.serviceCharge !== null && orderDetails.serviceCharge > 0 && (
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600">Service Charge</span>
              <span className="font-medium text-gray-900">
                ₹{orderDetails.serviceCharge.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center pt-3 bg-primary-50 -mx-6 px-6 py-4 rounded-lg">
            <span className="text-lg font-semibold text-gray-900">
              Total Amount
            </span>
            <span className="text-2xl font-bold text-primary-600">
              ₹{orderDetails.totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
