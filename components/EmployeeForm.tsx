'use client'

import { useEffect, useState } from 'react'
import { X, Eye, EyeOff } from 'lucide-react'
import {
  addEmployee,
  getAllRoles,
  getEmployeeById,
  updateEmployee,
} from '@/app/services/api'
import Alert from './Alert'

/* TYPES */
interface Role {
  id: number
  roleName: string
  activeStatus: boolean
}

interface FormData {
  employeeName: string
  emailId: string
  password?: string
  confirmPassword?: string
  contactNumber: string
  roleId: number
  activeStatus: boolean
  createdDate?: string
}

interface FormErrors {
  employeeName?: string
  emailId?: string
  password?: string
  confirmPassword?: string
  contactNumber?: string
  roleId?: string
}

/* COMPONENT */
export default function EmployeeForm({
  userId,
  onClose,
  onSave,
}: {
  userId: number | null
  onClose: () => void
  onSave: () => void
}) {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [formData, setFormData] = useState<FormData>({
    employeeName: '',
    emailId: '',
    password: '',
    confirmPassword: '',
    contactNumber: '',
    roleId: 0,
    activeStatus: true,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const isEdit = Boolean(userId)


useEffect(() => {
  const loadRoles = async () => {
    try {
      const res = await getAllRoles()
      setRoles(res.filter((r: Role) => r.activeStatus))
    } catch (error) {
      console.error('Error loading roles:', error)
      showAlert('Failed to load roles. Please try again.', 'error')
    }
  }
  loadRoles()
}, [])

useEffect(() => {
  if (!userId) return

  const loadUser = async () => {
    try {
      const data = await getEmployeeById(userId)
      setFormData({
        employeeName: data.employeeName,
        emailId: data.emailId,
        contactNumber: data.contactNumber,
        roleId: data.roleId,
        activeStatus: data.activeStatus,
        password: data.password,
        confirmPassword: data.confirmPassword,
        createdDate: data.createdDate,
      })
    } catch (error) {
      console.error('Error loading user:', error)
      showAlert('Failed to load user data. Please try again.', 'error')
    }
  }

  loadUser()
}, [userId])


  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // User name validation
    if (!formData.employeeName?.trim()) {
      newErrors.employeeName = 'User name is required'
    }

    // Email validation
    if (!formData.emailId?.trim()) {
      newErrors.emailId = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailId)) {
      newErrors.emailId = 'Invalid email format'
    }

    // Contact number validation
    if (!formData.contactNumber?.trim()) {
      newErrors.contactNumber = 'Mobile is required'
    } else if (!/^[0-9]{10}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = 'Enter valid 10 digit number'
    }

    if (!formData.roleId || formData.roleId === 0) {
      newErrors.roleId = 'Role is required'
    }

    // Password validation (only for new users)
    if (!isEdit) {
      if (!formData.password?.trim()) {
        newErrors.password = 'Password is required'
      } else if (formData.password.length < 6) {
        newErrors.password = 'Min 6 characters'
      }
    } else if (formData.password && formData.password.length > 0 && formData.password.length < 6) {
      newErrors.password = 'Min 6 characters'
    }

    // Confirm password validation
    if (formData.password && formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    const updatedValue = type === 'checkbox' ? checked : value

    setFormData(prev => ({
      ...prev,
      [name]: name === 'roleId' ? Number(value) : updatedValue,
    }))

    // Clear error when user starts typing/changing the field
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

      if (isEdit && userId) {
        await updateEmployee(userId, {
          ...formData,
          id: userId,
          createdDate: formData.createdDate || now,
          modifiedDate: now,
        })
      } else {
        await addEmployee({
          ...formData,
          id: 0,
          createdDate: now,
          modifiedDate: now,
        })
      }

      showAlert(
        `Employee ${isEdit ? 'updated' : 'created'} successfully`,
        'success'
      )

      setTimeout(() => {
        onClose()
        onSave()
      }, 1500)

    } catch (error) {
      console.error('Error in employee process:', error)
      showAlert(
        `Failed to ${isEdit ? 'update' : 'create'} employee`,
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
            {isEdit ? 'Edit Employee' : 'Add Employee'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* USER NAME & EMAIL */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User Name *</label>
              <input
                name="employeeName"
                value={formData.employeeName}
                onChange={handleChange}
                maxLength={50}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.employeeName && <p className="text-red-500 text-xs mt-1">{errors.employeeName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                name="emailId"
                value={formData.emailId}
                onChange={handleChange}
                maxLength={100}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.emailId && <p className="text-red-500 text-xs mt-1">{errors.emailId}</p>}
            </div>
          </div>

          {/* MOBILE & ROLE */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile *</label>
              <input
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                maxLength={10}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.contactNumber && <p className="text-red-500 text-xs mt-1">{errors.contactNumber}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
              <select
                name="roleId"
                value={formData.roleId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value={0}>Select Role</option>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.roleName}</option>
                ))}
              </select>
              {errors.roleId && <p className="text-red-500 text-xs mt-1">{errors.roleId}</p>}
            </div>
          </div>

          {/* PASSWORDS */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password * {isEdit && '(optional)'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  maxLength={50}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent pr-10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-3 top-2.5 text-gray-500"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  maxLength={50}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent pr-10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                  className="absolute right-3 top-2.5 text-gray-500"
                >
                  {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* ACTIVE */}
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
