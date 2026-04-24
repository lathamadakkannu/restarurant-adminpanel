'use client'

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

interface SalesReportsTabProps {
  startDate: string
  endDate: string
}

interface SalesData {
  date: string
  dineInSales: number
  parcelSales: number
  totalSales: number
}

interface CategorySales {
  category: string
  sales: number
  count: number
}

const COLORS = ['#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899']

export default function SalesReportsTab({ startDate, endDate }: SalesReportsTabProps) {
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [categorySales, setCategorySales] = useState<CategorySales[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    totalSales: 0,
    totalDineIn: 0,
    totalParcel: 0,
    averageDaily: 0,
    totalOrders: 0,
  })

  useEffect(() => {
    fetchSalesData()
    fetchCategorySales()
  }, [startDate, endDate])

  const fetchSalesData = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/reports/sales?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setSalesData(Array.isArray(data) ? data : [])
        
        // Calculate summary
        const totalSales = data.reduce((sum: number, item: SalesData) => sum + (item.totalSales || 0), 0)
        const totalDineIn = data.reduce((sum: number, item: SalesData) => sum + (item.dineInSales || 0), 0)
        const totalParcel = data.reduce((sum: number, item: SalesData) => sum + (item.parcelSales || 0), 0)
        const days = data.length || 1
        
        setSummary({
          totalSales,
          totalDineIn,
          totalParcel,
          averageDaily: totalSales / days,
          totalOrders: data.length,
        })
      }
    } catch (error) {
      console.error('Error fetching sales data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategorySales = async () => {
    try {
      const response = await fetch(
        `/api/reports/category-sales?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setCategorySales(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching category sales:', error)
    }
  }

  const chartData = salesData.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    'Dine-In': item.dineInSales || 0,
    'Parcel': item.parcelSales || 0,
    'Total': item.totalSales || 0,
  }))

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading sales data...</div>
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Sales</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalSales.toLocaleString()}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Dine-In</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalDineIn.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Parcel</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalParcel.toLocaleString()}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Avg Daily</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.averageDaily.toFixed(0)}</p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900">{summary.totalOrders}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="Dine-In" fill="#10b981" />
              <Bar dataKey="Parcel" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Sales Pie Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales by Category</h3>
          {categorySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categorySales}
                  dataKey="sales"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {categorySales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No category data available
            </div>
          )}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Daily Sales Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table id="report-table-sales" className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dine-In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parcel</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {salesData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{(item.dineInSales || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{(item.parcelSales || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ₹{(item.totalSales || 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

