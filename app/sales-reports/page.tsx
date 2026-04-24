'use client'

import { useState, useEffect } from 'react'
import { Calendar, Download } from 'lucide-react'
import SalesReportChart from '@/components/SalesReportChart'

interface SalesData {
  date: string
  dineInSales: number
  parcelSales: number
  totalSales: number
}

export default function SalesReportsPage() {
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  )
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  useEffect(() => {
    fetchSalesData()
  }, [startDate, endDate])

  const fetchSalesData = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/sales-reports?startDate=${startDate}&endDate=${endDate}`
      )
      if (!response.ok) {
        throw new Error('Failed to fetch sales data')
      }
      const data = await response.json()
      // Ensure data is an array
      setSalesData(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching sales data:', error)
      setSalesData([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Ensure salesData is always an array before using reduce
  const salesDataArray = Array.isArray(salesData) ? salesData : []
  const totalSales = salesDataArray.reduce((sum, item) => sum + (item.totalSales || 0), 0)
  const totalDineIn = salesDataArray.reduce((sum, item) => sum + (item.dineInSales || 0), 0)
  const totalParcel = salesDataArray.reduce((sum, item) => sum + (item.parcelSales || 0), 0)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Sales Reports</h1>
        <p className="text-gray-600 mt-1">View and analyze your sales data</p>
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-400" />
            <label className="text-sm font-medium text-gray-700">Start Date:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">End Date:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            onClick={fetchSalesData}
            className="ml-auto px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Sales</p>
            <p className="text-2xl font-bold text-gray-900">₹{totalSales.toLocaleString()}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Dine-In Sales</p>
            <p className="text-2xl font-bold text-gray-900">₹{totalDineIn.toLocaleString()}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Parcel Sales</p>
            <p className="text-2xl font-bold text-gray-900">₹{totalParcel.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
          <p className="text-gray-500">Loading sales data...</p>
        </div>
      ) : salesDataArray.length === 0 ? (
        <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
          <p className="text-gray-500">No sales data found for the selected period</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow border border-gray-100 p-6 mb-6">
            <SalesReportChart data={salesDataArray} />
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Dine-In Sales
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Parcel Sales
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Total Sales
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {salesDataArray.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(item.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{item.dineInSales.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{item.parcelSales.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ₹{item.totalSales.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

