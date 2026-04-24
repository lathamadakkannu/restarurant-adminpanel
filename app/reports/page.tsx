'use client'

import { useState } from 'react'
import { Calendar, Download, TrendingUp, DollarSign, ShoppingCart, Users, Utensils, Package, Receipt } from 'lucide-react'
import { exportTableToCSV } from '@/utils/exportReports'
import SalesReportsTab from '@/components/reports/SalesReportsTab'
import PurchaseReportsTab from '@/components/reports/PurchaseReportsTab'
import MenuReportsTab from '@/components/reports/MenuReportsTab'
import PaymentReportsTab from '@/components/reports/PaymentReportsTab'
import EmployeeReportsTab from '@/components/reports/EmployeeReportsTab'
import InventoryReportsTab from '@/components/reports/InventoryReportsTab'
import ExpenseReportsTab from '@/components/reports/ExpenseReportsTab'

type ReportTab = 'sales' | 'purchases' | 'menu' | 'payments' | 'employees' | 'inventory' | 'expenses'

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales')
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  )
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  const tabs = [
    { id: 'sales' as ReportTab, name: 'Sales Reports', icon: DollarSign },
    { id: 'purchases' as ReportTab, name: 'Purchase Reports', icon: ShoppingCart },
    { id: 'menu' as ReportTab, name: 'Menu Reports', icon: Utensils },
    { id: 'payments' as ReportTab, name: 'Payment Reports', icon: TrendingUp },
    { id: 'expenses' as ReportTab, name: 'Expense Reports', icon: Receipt },
    { id: 'employees' as ReportTab, name: 'Employee Reports', icon: Users },
    { id: 'inventory' as ReportTab, name: 'Inventory Reports', icon: Package },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-1">Comprehensive reports and insights</p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Calendar className="h-5 w-5 text-gray-400" />
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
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
            </div>
          </div>
          <button
            onClick={() => {
              const tableId = `report-table-${activeTab}`
              const table = document.getElementById(tableId)
              if (table) {
                exportTableToCSV(tableId, `${activeTab}-report`)
              } else {
                alert('No table found to export. Please ensure data is loaded.')
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow border border-gray-100 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                    ${
                      isActive
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <tab.icon className="h-5 w-5" />
                  {tab.name}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'sales' && (
            <SalesReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'purchases' && (
            <PurchaseReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'menu' && (
            <MenuReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'payments' && (
            <PaymentReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'employees' && (
            <EmployeeReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'inventory' && (
            <InventoryReportsTab startDate={startDate} endDate={endDate} />
          )}
          {activeTab === 'expenses' && (
            <ExpenseReportsTab startDate={startDate} endDate={endDate} />
          )}
        </div>
      </div>
    </div>
  )
}

