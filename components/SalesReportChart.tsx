'use client'

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface SalesData {
  date: string
  dineInSales: number
  parcelSales: number
  totalSales: number
}

interface SalesReportChartProps {
  data: SalesData[]
}

export default function SalesReportChart({ data }: SalesReportChartProps) {
  // Ensure data is always an array
  const dataArray = Array.isArray(data) ? data : []
  
  const chartData = dataArray.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    'Dine-In': item.dineInSales || 0,
    'Parcel': item.parcelSales || 0,
    'Total': item.totalSales || 0,
  }))
  
  if (dataArray.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No data available for chart</p>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trend</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip
            formatter={(value: number) => `₹${value.toLocaleString()}`}
          />
          <Legend />
          <Bar dataKey="Dine-In" fill="#10b981" />
          <Bar dataKey="Parcel" fill="#8b5cf6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

