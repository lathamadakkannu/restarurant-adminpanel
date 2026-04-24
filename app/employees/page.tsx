"use client"

import { useState, useEffect } from 'react'
import EmployeesList from '@/components/EmployeesList'
import { Plus } from 'lucide-react'
import { getAllEmployee, deleteEmployee } from '../services/api'
import EmployeeForm from '@/components/EmployeeForm'
import ConfirmModal from '@/components/ConfirmModal'
import Alert from '@/components/Alert'
import SearchInput from '@/components/SearchInput' // Add this import
import { ITEMS_PER_PAGE } from '@/utils/constants'
import Pagination from '@/utils/pagination/pagination'

export interface Employee {
  id: string
  employeeName: string
  employeeId: string
  mobileNumber: string
  email: string
  role: 'waiter' | 'cashier' | 'manager' | 'admin' | 'kitchen'
  isActive: boolean
}

const roleMap: Record<number, Employee['role']> = {
  1: 'admin',
  2: 'manager',
  3: 'cashier',
  4: 'waiter',
  5: 'kitchen',
}

export default function EmployeesPage() {
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [searchQuery, setSearchQuery] = useState('') // Add search state

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = ITEMS_PER_PAGE

  const [showForm, setShowForm] = useState(false)
  const [editingUserId, setEditingUserId] = useState<number | null>(null)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    fetchEmployees()
  }, [])

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(0)
  }, [searchQuery])

  const fetchEmployees = async () => {
    setLoading(true)
    try {
      const data = await getAllEmployee()
      const mapped = data.map((item: any) => ({
        id: String(item.id),
        employeeName: item.employeeName, 
        mobileNumber: item.contactNumber,
        email: item.emailId,
        role: roleMap[item.roleId] || 'waiter',
        isActive: item.activeStatus,
      }))
      setEmployees(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error(err)
      setEmployees([])
    } finally {
      setLoading(false)
    }
  }

  // Filter employees based on search query
  const filteredEmployees = employees.filter((employee) => {
    if (!searchQuery) return true
    const searchLower = searchQuery.toLowerCase()
    return employee.employeeName.toLowerCase().includes(searchLower)
  })

  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentEmployees = filteredEmployees.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(filteredEmployees.length / itemsPerPage)

  const handleAdd = () => {
    setEditingUserId(null)
    setShowForm(true)
  }

  const handleEdit = (employee: Employee) => {
    setEditingUserId(Number(employee.id))
    setShowForm(true)
  }

  const handleDeleteClick = (id: string) => {
    setDeleteId(id)
    setShowConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      await deleteEmployee(Number(deleteId))
      fetchEmployees()
      showAlert('Employee deleted successfully', 'success')
    } catch (error) {
      showAlert('Failed to delete employee', 'error')
    } finally {
      setShowConfirm(false)
      setDeleteId(null)
    }
  }

  const handleCancelDelete = () => {
    setShowConfirm(false)
    setDeleteId(null)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingUserId(null)
    fetchEmployees()
  }

  return (
    <div className="p-8">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Employees</h1>
          <p className="text-gray-600 mt-1">Manage restaurant staff</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg"
        >
          <Plus className="h-5 w-5" />
          Add Employee
        </button>
      </div>

      {/* Search Input */}
      <div className="mb-6">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by employee name..."
          className=""
        />
      </div>

      {/* Form */}
      {showForm && (
        <EmployeeForm
          userId={editingUserId}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      {/* Employees List */}
      <EmployeesList
        employees={currentEmployees}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      {pageCount > 1 && (
        <Pagination
          currentPage={currentPage}
          pageCount={pageCount}
          setCurrentPage={setCurrentPage}
          disabled={loading}
        />
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        open={showConfirm}
        title="Delete Employee"
        message="Are you sure you want to delete this employee?"
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
