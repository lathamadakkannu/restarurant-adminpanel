'use client'

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface ExpenseReportsTabProps {
  startDate: string
  endDate: string
}

interface ExpenseData {
  date: string
  totalAmount: number
  count: number
  approvedAmount: number
  pendingAmount: number
}

interface ExpenseByType {
  typeName: string
  totalAmount: number
  count: number
}

const COLORS = ['#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6', '#f97316']

export default function ExpenseReportsTab({ startDate, endDate }: ExpenseReportsTabProps) {
  const [expenseData, setExpenseData] = useState<ExpenseData[]>([])
  const [expenseByType, setExpenseByType] = useState<ExpenseByType[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    totalExpenses: 0,
    totalAmount: 0,
    approvedAmount: 0,
    pendingAmount: 0,
    averageExpense: 0,
  })

  useEffect(() => {
    fetchExpenseData()
    fetchExpenseByType()
  }, [startDate, endDate])

  const fetchExpenseData = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/reports/expenses?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setExpenseData(Array.isArray(data) ? data : [])
        
        const totalAmount = data.reduce((sum: number, item: ExpenseData) => sum + (item.totalAmount || 0), 0)
        const approvedAmount = data.reduce((sum: number, item: ExpenseData) => sum + (item.approvedAmount || 0), 0)
        const pendingAmount = data.reduce((sum: number, item: ExpenseData) => sum + (item.pendingAmount || 0), 0)
        const count = data.reduce((sum: number, item: ExpenseData) => sum + (item.count || 0), 0)
        
        setSummary({
          totalExpenses: count,
          totalAmount,
          approvedAmount,
          pendingAmount,
          averageExpense: count > 0 ? totalAmount / count : 0,
        })
      }
    } catch (error) {
      console.error('Error fetching expense data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchExpenseByType = async () => {
    try {
      const response = await fetch(
        `/api/reports/expenses-by-type?startDate=${startDate}&endDate=${endDate}`
      )
      if (response.ok) {
        const data = await response.json()
        setExpenseByType(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching expense by type:', error)
    }
  }

  const chartData = expenseData.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    'Total': item.totalAmount || 0,
    'Approved': item.approvedAmount || 0,
    'Pending': item.pendingAmount || 0,
  }))

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading expense data...</div>
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Expenses</p>
          <p className="text-2xl font-bold text-gray-900">{summary.totalExpenses}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Amount</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalAmount.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Approved</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.approvedAmount.toLocaleString()}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.pendingAmount.toLocaleString()}</p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Avg Expense</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.averageExpense.toFixed(0)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Trend */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense Trend</h3>
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="Total" fill="#3b82f6" />
                <Bar dataKey="Approved" fill="#10b981" />
                <Bar dataKey="Pending" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No expense data available
            </div>
          )}
        </div>

        {/* Expenses by Type */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Expenses by Type</h3>
          {expenseByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseByType}
                  dataKey="totalAmount"
                  nameKey="typeName"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {expenseByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No expense type data available
            </div>
          )}
        </div>
      </div>

      {/* Expense by Type Table */}
      {expenseByType.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Expenses by Type</h3>
          </div>
          <div className="overflow-x-auto">
            <table id="report-table-expenses" className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expense Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {expenseByType.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.typeName}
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

