'use client'

import { useEffect, useState } from 'react'
import { Table } from '@/app/table/page'
import { Pencil, Trash2 } from 'lucide-react'
import { getAllFloors, getAllEmployee } from '@/app/services/api'

interface TablesListProps {
  tables: Table[]
  loading: boolean
  onEdit: (table: Table) => void
  onDelete: (id: string) => void
}

interface Floor {
  id: number
  floorName: string
  activeStatus: boolean
}

interface Employee {
  id: number
  employeeName: string
  emailId: string
  contactNumber: string
  roleId: number
  activeStatus: boolean
}

/* HELPER FUNCTION - Format enum values */
const formatEnumValue = (value: string): string => {
  return value
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export default function TablesList({
  tables,
  loading,
  onEdit,
  onDelete,
}: TablesListProps) {
  const [floors, setFloors] = useState<Floor[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const tablesArray = Array.isArray(tables) ? tables : []

  const statusColors: Record<string, string> = {
    FREE: 'bg-green-100 text-green-800',
    OCCUPIED: 'bg-red-100 text-red-800',
    PARTIALLY_OCCUPIED: 'bg-orange-100 text-orange-800',
    RESERVED: 'bg-yellow-100 text-yellow-800',
    MAINTENANCE: 'bg-gray-100 text-gray-800',
  }

  // Fetch floors and employees data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [floorsData, employeesData] = await Promise.all([
          getAllFloors(),
          getAllEmployee()
        ])
        setFloors(floorsData)
        setEmployees(employeesData)
      } catch (error) {
        console.error('Error loading data:', error)
      }
    }

    loadData()
  }, [])

  // Helper function to get floor name by ID
  const getFloorName = (floorId: number): string => {
    const floor = floors.find(f => f.id === floorId)
    return floor ? floor.floorName : `Floor ${floorId}`
  }

  // Helper function to get employee name by ID
  const getEmployeeName = (employeeId: number): string => {
    const employee = employees.find(e => e.id === employeeId)
    return employee ? employee.employeeName : 'Unassigned'
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (tablesArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <p className="text-gray-500">No tables found. Add your first table!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Table Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Floor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                 Employee
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Occupied
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Total Amount (₹)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Active
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tablesArray.map((table) => (
              <tr key={table.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {table.tableNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getFloorName(table.floorId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getEmployeeName(table.employeeId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                  {table.capacity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                  {table.occupiedSeats}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                  {table.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      statusColors[table.tableStatus] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {formatEnumValue(table.tableStatus)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1 text-sm ${
                    table.activeStatus ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {table.activeStatus ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(table)}
                      className="text-primary-600 hover:text-primary-900 p-1"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(table.id)}
                      className="text-red-600 hover:text-red-900 p-1"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
