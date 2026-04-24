'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  addTable,
  getTableById,
  updateTable,
  getAllFloors,
  getAllEmployee,  // Add this import
} from '@/app/services/api'
import Alert from './Alert'

interface TableResponse {
  id: number
  floorId: number
  employeeId: number
  tableNumber: string
  tableStatus: 'FREE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'PARTIALLY_OCCUPIED'
  totalAmount?: number
  capacity: number
  occupiedSeats: number
  activeSessions?: number
  activeStatus: boolean
  createdDate?: string
  modifiedDate?: string
}

interface FormData {
  id: number
  floorId: number
  employeeId: number
  tableNumber: string
  tableStatus: 'FREE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'PARTIALLY_OCCUPIED'
  capacity: number
  occupiedSeats: number
  activeStatus: boolean
  createdDate?: string
  modifiedDate?: string
}

interface FormErrors {
  floorId?: string
  employeeId?: string
  tableNumber?: string
  capacity?: string
  occupiedSeats?: string
  tableStatus?: string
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

const formatEnumValue = (value: string): string => {
  return value
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export default function TableForm({
  tableId,
  onClose,
  onSave,
}: {
  tableId: number | null
  onClose: () => void
  onSave: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [floors, setFloors] = useState<Floor[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])  // Add this state
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [formData, setFormData] = useState<FormData>({
    id: 0,
    floorId: 0,
    employeeId: 0,  // Add this
    tableNumber: '',
    tableStatus: 'FREE',
    capacity: 0,
    occupiedSeats: 0,
    activeStatus: true,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const isEdit = Boolean(tableId)

  // Load floors and employees on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [floorsData, employeesData] = await Promise.all([
          getAllFloors(),
          getAllEmployee()
        ])
        setFloors(floorsData)
        setEmployees(employeesData.filter((emp: Employee) => emp.activeStatus))  // Only show active employees
      } catch (error) {
        console.error('Error loading data:', error)
        showAlert('Failed to load form data. Please try again.', 'error')
      }
    }

    loadData()
  }, [])

  // Load table data if editing
  useEffect(() => {
    if (!tableId) return

    const loadTable = async () => {
      try {
        const data: TableResponse = await getTableById(tableId)

        setFormData({
          id: data.id,
          floorId: data.floorId,
          employeeId: data.employeeId,  // Add this
          tableNumber: data.tableNumber,
          tableStatus: data.tableStatus,
          capacity: data.capacity,
          occupiedSeats: data.occupiedSeats,
          activeStatus: data.activeStatus,
          createdDate: data.createdDate,
          modifiedDate: data.modifiedDate,
        })
      } catch (error) {
        console.error('Error loading table:', error)
        showAlert('Failed to load table data. Please try again.', 'error')
      }
    }

    loadTable()
  }, [tableId])

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.floorId || formData.floorId === 0) {
      newErrors.floorId = 'Floor is required'
    }

    if (!formData.employeeId || formData.employeeId === 0) {  // Add this validation
      newErrors.employeeId = 'Employee is required'
    }

    if (!formData.tableNumber?.trim()) {
      newErrors.tableNumber = 'Table number is required'
    }

    if (!formData.capacity || formData.capacity < 1 || formData.capacity > 20) {
      newErrors.capacity = 'Capacity must be between 1-20'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target

    if (name === 'capacity' || name === 'floorId' || name === 'employeeId') {
      setFormData(prev => ({
        ...prev,
        [name]: Number(value),
      }))
    } else if (name === 'activeStatus') {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }))
    }

    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined,
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    try {
      const now = new Date().toISOString()

      if (isEdit && tableId) {
        await updateTable(tableId, {
          ...formData,
          modifiedDate: now,
        })
        showAlert('Table updated successfully', 'success')
      } else {
        await addTable({
          ...formData,
          id: 0,
          createdDate: now,
          modifiedDate: now,
        })
        showAlert('Table created successfully', 'success')
      }

      setTimeout(() => {
        onClose()
        onSave()
      }, 1500)

    } catch (error) {
      console.error('Error in table process:', error)
      showAlert(
        `Failed to ${isEdit ? 'update' : 'create'} table`,
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Edit Table' : 'Add Table'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* FLOOR & TABLE NUMBER */}
          <div className="grid grid-cols-2 gap-4">


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Employee *</label>
              <select
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value={0}>Select Employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.employeeName}
                  </option>
                ))}
              </select>
              {errors.employeeId && <p className="text-red-500 text-xs mt-1">{errors.employeeId}</p>}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Table Number *</label>
              <input
                name="tableNumber"
                value={formData.tableNumber}
                onChange={handleChange}
                maxLength={10}
                placeholder="e.g., TBL01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.tableNumber && <p className="text-red-500 text-xs mt-1">{errors.tableNumber}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Floor *</label>
              <select
                name="floorId"
                value={formData.floorId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value={0}>Select Floor</option>
                {floors.map((floor) => (
                  <option key={floor.id} value={floor.id}>
                    {floor.floorName}
                  </option>
                ))}
              </select>
              {errors.floorId && <p className="text-red-500 text-xs mt-1">{errors.floorId}</p>}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
              <select
                name="tableStatus"
                value={formData.tableStatus}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="FREE">{formatEnumValue('FREE')}</option>
                <option value="OCCUPIED">{formatEnumValue('OCCUPIED')}</option>
                <option value="PARTIALLY_OCCUPIED">{formatEnumValue('PARTIALLY_OCCUPIED')}</option>
                <option value="RESERVED">{formatEnumValue('RESERVED')}</option>
                <option value="MAINTENANCE">{formatEnumValue('MAINTENANCE')}</option>
              </select>
            </div>

          </div>

          {/* STATUS & CAPACITY */}
          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity *</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="0"
                step="1"
                maxLength={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.capacity && <p className="text-red-500 text-xs mt-1">{errors.capacity}</p>}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Occupied Seats</label>
              <input
                type="number"
                name="occupiedSeats"
                value={formData.occupiedSeats}
                onChange={handleChange}
                min="0"
                step="1"
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 cursor-not-allowed"
              />
            
            </div>

          </div>


          {/* ACTIVE STATUS */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="activeStatus"
              checked={formData.activeStatus}
              onChange={handleChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-700">Active</label>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
