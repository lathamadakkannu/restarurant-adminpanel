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

interface PurchaseReportsTabProps {
  startDate: string
  endDate: string
}

interface PurchaseData {
  date: string
  totalAmount: number
  count: number
  paidAmount: number
  pendingAmount: number
}

interface SupplierData {
  supplier: string
  totalAmount: number
  count: number
}

export default function PurchaseReportsTab({ startDate, endDate }: PurchaseReportsTabProps) {
  const [purchaseData, setPurchaseData] = useState<PurchaseData[]>([])
  const [supplierData, setSupplierData] = useState<SupplierData[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    totalPurchases: 0,
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
    averagePurchase: 0,
  })

  useEffect(() => {
    fetchPurchaseData()
    fetchSupplierData()
  }, [startDate, endDate])

  const fetchPurchaseData = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/reports/purchases?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setPurchaseData(Array.isArray(data) ? data : [])
        
        const totalAmount = data.reduce((sum: number, item: PurchaseData) => sum + (item.totalAmount || 0), 0)
        const paidAmount = data.reduce((sum: number, item: PurchaseData) => sum + (item.paidAmount || 0), 0)
        const pendingAmount = data.reduce((sum: number, item: PurchaseData) => sum + (item.pendingAmount || 0), 0)
        const count = data.reduce((sum: number, item: PurchaseData) => sum + (item.count || 0), 0)
        
        setSummary({
          totalPurchases: count,
          totalAmount,
          paidAmount,
          pendingAmount,
          averagePurchase: count > 0 ? totalAmount / count : 0,
        })
      }
    } catch (error) {
      console.error('Error fetching purchase data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSupplierData = async () => {
    try {
      const response = await fetch(
        `/api/reports/supplier-purchases?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setSupplierData(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching supplier data:', error)
    }
  }

  const chartData = purchaseData.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    'Total': item.totalAmount || 0,
    'Paid': item.paidAmount || 0,
    'Pending': item.pendingAmount || 0,
  }))

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading purchase data...</div>
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Purchases</p>
          <p className="text-2xl font-bold text-gray-900">{summary.totalPurchases}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Amount</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalAmount.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Paid</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.paidAmount.toLocaleString()}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.pendingAmount.toLocaleString()}</p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Avg Purchase</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.averagePurchase.toFixed(0)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Purchase Trend */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="Total" fill="#3b82f6" />
              <Bar dataKey="Paid" fill="#10b981" />
              <Bar dataKey="Pending" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Supplier Breakdown */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchases by Supplier</h3>
          {supplierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={supplierData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="supplier" type="category" width={150} />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                <Bar dataKey="totalAmount" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No supplier data available
            </div>
          )}
        </div>
      </div>

      {/* Supplier Table */}
      {supplierData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Supplier Summary</h3>
          </div>
          <div className="overflow-x-auto">
            <table id="report-table-purchases" className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purchases</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {supplierData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.supplier || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.count}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{(item.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{item.count > 0 ? ((item.totalAmount || 0) / item.count).toFixed(0) : 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

