'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  addExpenseType,
  getExpenseTypeById,
  updateExpenseType,
} from '@/app/services/api'
import Alert from './Alert'

interface FormData {
  typeName: string
  description: string
  expenseCategoryId: number
  activeStatus: boolean
  createdDate?: string
}

interface FormErrors {
  typeName?: string
  expenseCategoryId?: string
  description?: string
}

interface ExpenseCategory {
  id: number
  name: string
  activeStatus: boolean
}

interface ExpenseTypeFormProps {
  typeId: number | null
  categories: ExpenseCategory[]
  onClose: () => void
  onSave: () => void
}

export default function ExpenseTypeForm({
  typeId,
  categories,
  onClose,
  onSave,
}: ExpenseTypeFormProps) {
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [formData, setFormData] = useState<FormData>({
    typeName: '',
    description: '',
    expenseCategoryId: categories[0]?.id || 0,
    activeStatus: true,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const isEdit = Boolean(typeId)

  useEffect(() => {
    const loadType = async () => {
      if (!typeId) return
      
      setLoading(true)
      try {
        const data = await getExpenseTypeById(typeId)
        setFormData({
          typeName: data.typeName || '',
          description: data.description || '',
          // Handle both possible field names from backend
          expenseCategoryId: data.expenseCategoryId || data.categoryId || categories[0]?.id || 0,
          activeStatus: data.activeStatus ?? true,
          createdDate: data.createdDate,
        })
      } catch (error: any) {
        console.error('Error loading expense type:', error)
        const errorMessage = error.response?.data?.message || 
                            error.response?.data?.error ||
                            'Failed to load expense type data'
        showAlert(errorMessage, 'error')
      } finally {
        setLoading(false)
      }
    }
    loadType()
  }, [typeId, categories])

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.typeName?.trim()) {
      newErrors.typeName = 'Type name is required'
    } else if (formData.typeName.trim().length < 2) {
      newErrors.typeName = 'Type name must be at least 2 characters'
    } else if (formData.typeName.trim().length > 100) {
      newErrors.typeName = 'Type name must not exceed 100 characters'
    }

    if (!formData.expenseCategoryId || formData.expenseCategoryId === 0) {
      newErrors.expenseCategoryId = 'Category is required'
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description must not exceed 500 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    const updatedValue = type === 'checkbox' ? checked : 
      name === 'expenseCategoryId' ? Number(value) : value

    setFormData(prev => ({
      ...prev,
      [name]: updatedValue,
    }))

    // Clear error for the field being edited
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined,
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      showAlert('Please fix the errors before submitting', 'error')
      return
    }

    setLoading(true)
    try {
      // Match exact backend structure
      const submitData = {
        typeName: formData.typeName.trim(),
        expenseCategoryId: Number(formData.expenseCategoryId),
        description: formData.description.trim(),
        activeStatus: formData.activeStatus
      }

      if (isEdit && typeId) {
        // For edit, include ID and dates
        const payload = {
          ...submitData,
          id: Number(typeId),
          createdDate: formData.createdDate,
          modifiedDate: new Date().toISOString()
        }
        
        console.log('Updating expense type:', payload)
        await updateExpenseType(typeId, payload)
      } else {
        // For add, backend may auto-generate id and dates
        console.log('Adding expense type:', submitData)
        await addExpenseType(submitData)
      }

      showAlert(
        `Expense type ${isEdit ? 'updated' : 'created'} successfully`,
        'success'
      )

      setTimeout(() => {
        onClose()
        onSave()
      }, 1500)

    } catch (error: any) {
      console.error('Error in expense type process:', error)
      console.error('Error response:', error.response?.data)
      
      // Better error handling
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          error.message ||
                          `Failed to ${isEdit ? 'update' : 'create'} expense type`
      
      showAlert(errorMessage, 'error')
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
            {isEdit ? 'Edit Expense Type' : 'Add Expense Type'}
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* TYPE NAME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type Name *
            </label>
            <input
              type="text"
              name="typeName"
              value={formData.typeName}
              onChange={handleChange}
              maxLength={100}
              placeholder="Enter expense type name"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.typeName ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={loading}
            />
            {errors.typeName && (
              <p className="text-red-500 text-xs mt-1">{errors.typeName}</p>
            )}
          </div>

          {/* CATEGORY */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              name="expenseCategoryId"
              value={formData.expenseCategoryId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.expenseCategoryId ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={loading}
            >
              <option value={0}>Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.expenseCategoryId && (
              <p className="text-red-500 text-xs mt-1">{errors.expenseCategoryId}</p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              maxLength={500}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Description of this expense type (optional)"
              disabled={loading}
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">{errors.description}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              {formData.description.length}/500 characters
            </p>
          </div>

          {/* ACTIVE STATUS */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="activeStatus"
              id="activeStatus"
              checked={formData.activeStatus}
              onChange={handleChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              disabled={loading}
            />
            <label htmlFor="activeStatus" className="text-sm text-gray-700">
              Active Status
            </label>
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
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
