'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Alert from '@/components/Alert'
import SearchInput from '@/components/SearchInput'
import { getAllOrders, getAllEmployee } from '../services/api'
import { ITEMS_PER_PAGE } from '@/utils/constants'
import Pagination from '@/utils/pagination/pagination'
import OrdersList from '@/components/OrdersList'

export interface Order {
  id: string
  orderNumber: string
  createdById?: number
  createdByName?: string
  orderType: string
  orderStatus: string
  totalAmount: number
  createdAt: string
  updatedAt: string
  tableId?: number
  tableNumber?: string
  employeeId?: number
  employeeName?: string
}

interface Employee {
  id: number
  employeeName: string
  emailId: string
  contactNumber: string
  roleId: number
  activeStatus: boolean
}

const getTodayDate = (): string => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function OrdersPage() {
  const router = useRouter()
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = ITEMS_PER_PAGE

  const [searchQuery, setSearchQuery] = useState('')
  const [startDate, setStartDate] = useState(getTodayDate())
  const [endDate, setEndDate] = useState(getTodayDate())

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const fetchEmployees = useCallback(async () => {
    try {
      const data = await getAllEmployee()
      setEmployees(data)
      return data
    } catch (err) {
      console.error('Failed to fetch employees:', err)
      return []
    }
  }, [])

  const fetchOrders = useCallback(async (employeeList: Employee[]) => {
    setLoading(true)
    try {
      const params: any = {}
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate

      const data = await getAllOrders(params)
      const mapped = data.map((order: any) => {
        const employee = employeeList.find((emp) => emp.id === order.createdById)
        return {
          id: String(order.id),
          orderNumber: order.orderNumber || `#ORD-${order.id}`,
          createdById: order.createdById,
          createdByName: employee?.employeeName || 'Unknown',
          employeeId: order.createdById,
          employeeName: employee?.employeeName || 'Unknown',
          orderType: order.orderType,
          orderStatus: order.orderStatus,
          totalAmount: order.totalAmount || 0,
          createdAt: order.createdDate || order.createdAt,
          updatedAt: order.modifiedDate || order.updatedAt,
          tableId: order.tableIds?.[0],
          tableNumber: order.tableNames?.[0],
        }
      })
      setOrders(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error(err)
      setOrders([])
      showAlert('Failed to fetch orders', 'error')
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate])

  useEffect(() => {
    const initializeData = async () => {
      const employeeList = await fetchEmployees()
      await fetchOrders(employeeList)
    }
    initializeData()
  }, [fetchEmployees, fetchOrders])

  useEffect(() => {
    setCurrentPage(0)
  }, [startDate, endDate, searchQuery])

  const handleFilterApply = async () => {
    await fetchOrders(employees)
  }

  const handleClearFilters = async () => {
    const today = getTodayDate()
    setStartDate(today)
    setEndDate(today)
    setSearchQuery('')
    
    setLoading(true)
    try {
      const params: any = {
        startDate: today,
        endDate: today
      }

      const data = await getAllOrders(params)
      const mapped = data.map((order: any) => {
        const employee = employees.find((emp) => emp.id === order.createdById)
        return {
          id: String(order.id),
          orderNumber: order.orderNumber || `#ORD-${order.id}`,
          createdById: order.createdById,
          createdByName: employee?.employeeName || 'Unknown',
          employeeId: order.createdById,
          employeeName: employee?.employeeName || 'Unknown',
          orderType: order.orderType,
          orderStatus: order.orderStatus,
          totalAmount: order.totalAmount || 0,
          createdAt: order.createdDate || order.createdAt,
          updatedAt: order.modifiedDate || order.updatedAt,
          tableId: order.tableIds?.[0],
          tableNumber: order.tableNames?.[0],
        }
      })
      setOrders(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error(err)
      setOrders([])
      showAlert('Failed to fetch orders', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleStartDateChange = (newStartDate: string) => {
    setStartDate(newStartDate)
    if (endDate && newStartDate > endDate) {
      setEndDate('')
    }
  }

  const handleViewOrder = (orderId: string) => {
    router.push(`/order/${orderId}`)
  }

  const filteredOrders = orders.filter((order) => {
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      return (
        order.orderNumber.toLowerCase().includes(searchLower) ||
        (order.createdByName && order.createdByName.toLowerCase().includes(searchLower)) ||
        (order.tableNumber && order.tableNumber.toLowerCase().includes(searchLower))
      )
    }
    
    return true
  })

  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentOrders = filteredOrders.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(filteredOrders.length / itemsPerPage)

  return (
    <div className="p-8">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-600 mt-1">View and manage restaurant orders</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="mb-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by order number, employee name, or table"
            className="w-full"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleFilterApply}
              className="w-full px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium shadow-sm"
            >
              Search
            </button>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium border border-gray-300"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <OrdersList 
        items={currentOrders} 
        loading={loading}
        onViewOrder={handleViewOrder}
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
