'use client'

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface MenuReportsTabProps {
  startDate: string
  endDate: string
}

interface MenuItemSales {
  itemName: string
  quantity: number
  totalSales: number
  orderCount: number
}

interface CategoryPerformance {
  category: string
  itemsSold: number
  totalSales: number
}

export default function MenuReportsTab({ startDate, endDate }: MenuReportsTabProps) {
  const [topItems, setTopItems] = useState<MenuItemSales[]>([])
  const [categoryPerformance, setCategoryPerformance] = useState<CategoryPerformance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMenuData()
  }, [startDate, endDate])

  const fetchMenuData = async () => {
    setLoading(true)
    try {
      const topItemsResponse = await fetch(
        `/api/reports/top-menu-items?startDate=${startDate}&endDate=${endDate}`
      )
      if (topItemsResponse.ok) {
        const data = await topItemsResponse.json()
        setTopItems(Array.isArray(data) ? data : [])
      }

      const categoryResponse = await fetch(
        `/api/reports/menu-category-performance?startDate=${startDate}&endDate=${endDate}`
      )
      if (categoryResponse.ok) {
        const data = await categoryResponse.json()
        setCategoryPerformance(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching menu data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading menu data...</div>
  }

  return (
    <div className="space-y-6">
      {/* Top Items Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Selling Items</h3>
        {topItems.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topItems.slice(0, 10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="itemName" type="category" width={200} />
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              <Bar dataKey="totalSales" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[400px] text-gray-500">
            No menu item data available
          </div>
        )}
      </div>

      {/* Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Performance</h3>
          {categoryPerformance.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                <Bar dataKey="totalSales" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No category data available
            </div>
          )}
        </div>

        {/* Top Items Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Top 10 Items</h3>
          </div>
          <div className="overflow-x-auto">
            <table id="report-table-menu" className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {topItems.slice(0, 10).map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{(item.totalSales || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.orderCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

