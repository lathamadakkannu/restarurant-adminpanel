'use client'

import { useState, useEffect } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface PaymentReportsTabProps {
  startDate: string
  endDate: string
}

interface PaymentModeData {
  paymentMode: string
  amount: number
  count: number
}

interface DailyPayment {
  date: string
  cash: number
  card: number
  upi: number
  total: number
}

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444']

export default function PaymentReportsTab({ startDate, endDate }: PaymentReportsTabProps) {
  const [paymentModes, setPaymentModes] = useState<PaymentModeData[]>([])
  const [dailyPayments, setDailyPayments] = useState<DailyPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalTransactions: 0,
    cashAmount: 0,
    cardAmount: 0,
    upiAmount: 0,
  })

  useEffect(() => {
    fetchPaymentData()
  }, [startDate, endDate])

  const fetchPaymentData = async () => {
    setLoading(true)
    try {
      const modesResponse = await fetch(
        `/api/reports/payment-modes?startDate=${startDate}&endDate=${endDate}`
      )
      if (modesResponse.ok) {
        const data = await modesResponse.json()
        setPaymentModes(Array.isArray(data) ? data : [])
        
        const totalAmount = data.reduce((sum: number, item: PaymentModeData) => sum + (item.amount || 0), 0)
        const totalTransactions = data.reduce((sum: number, item: PaymentModeData) => sum + (item.count || 0), 0)
        const cash = data.find((item: PaymentModeData) => item.paymentMode === 'cash')
        const card = data.find((item: PaymentModeData) => item.paymentMode === 'card')
        const upi = data.find((item: PaymentModeData) => item.paymentMode === 'upi')
        
        setSummary({
          totalAmount,
          totalTransactions,
          cashAmount: cash?.amount || 0,
          cardAmount: card?.amount || 0,
          upiAmount: upi?.amount || 0,
        })
      }

      const dailyResponse = await fetch(
        `/api/reports/daily-payments?startDate=${startDate}&endDate=${endDate}`
      )
      if (dailyResponse.ok) {
        const data = await dailyResponse.json()
        setDailyPayments(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching payment data:', error)
    } finally {
      setLoading(false)
    }
  }

  const chartData = dailyPayments.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    Cash: item.cash || 0,
    Card: item.card || 0,
    UPI: item.upi || 0,
  }))

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading payment data...</div>
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Amount</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.totalAmount.toLocaleString()}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Cash</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.cashAmount.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Card</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.cardAmount.toLocaleString()}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">UPI</p>
          <p className="text-2xl font-bold text-gray-900">₹{summary.upiAmount.toLocaleString()}</p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Transactions</p>
          <p className="text-2xl font-bold text-gray-900">{summary.totalTransactions}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Mode Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Mode Distribution</h3>
          {paymentModes.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentModes}
                  dataKey="amount"
                  nameKey="paymentMode"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {paymentModes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No payment data available
            </div>
          )}
        </div>

        {/* Daily Payment Trend */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Payment Trend</h3>
          {dailyPayments.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="Cash" fill="#10b981" />
                <Bar dataKey="Card" fill="#3b82f6" />
                <Bar dataKey="UPI" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No daily payment data available
            </div>
          )}
        </div>
      </div>

      {/* Payment Modes Table */}
      {paymentModes.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Payment Mode Summary</h3>
          </div>
          <div className="overflow-x-auto">
            <table id="report-table-payments" className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Mode</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transactions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paymentModes.map((item, index) => {
                  const percentage = summary.totalAmount > 0 
                    ? ((item.amount || 0) / summary.totalAmount * 100).toFixed(1)
                    : 0
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                        {item.paymentMode || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.count}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{(item.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{item.count > 0 ? ((item.amount || 0) / item.count).toFixed(0) : 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {percentage}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

