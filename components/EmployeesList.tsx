'use client'

import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react'
import { Employee } from '@/app/employees/page'

interface EmployeesListProps {
  employees: Employee[]
  loading: boolean
  onEdit: (employee: Employee) => void
  onDelete: (id: string) => void
}

export default function EmployeesList({
  employees,
  loading,
  onEdit,
  onDelete,
}: EmployeesListProps) {
  // Ensure employees is always an array
  const employeesArray = Array.isArray(employees) ? employees : []
  const roleLabels: Record<string, string> = {
    waiter: 'Waiter',
    cashier: 'Cashier',
    manager: 'Manager',
    admin: 'Admin',
    kitchen: 'Kitchen Staff',
  }

  const roleColors: Record<string, string> = {
    waiter: 'bg-blue-100 text-blue-800',
    cashier: 'bg-green-100 text-green-800',
    manager: 'bg-purple-100 text-purple-800',
    admin: 'bg-red-100 text-red-800',
    kitchen: 'bg-orange-100 text-orange-800',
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

  if (employeesArray.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
        <p className="text-gray-500">No employees found. Add your first employee!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Employee ID
              </th> */}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employeesArray.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {employee.id}
                </td> */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {employee.employeeName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {employee.mobileNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {employee.email || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      roleColors[employee.role] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {roleLabels[employee.role]}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {employee.isActive ? (
                    <span className="inline-flex items-center gap-1 text-sm text-green-600">
                      
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm text-red-600">
                     
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(employee)}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(employee.id)}
                      className="text-red-600 hover:text-red-900"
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

