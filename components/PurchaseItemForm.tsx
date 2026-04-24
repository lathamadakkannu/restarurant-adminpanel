'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  addPurchaseItem,
  getPurchaseItemById,
  updatePurchaseItem,
} from '@/app/services/api'
import Alert from './Alert'

/* TYPES */
interface FormData {
  itemName: string
  itemCode: string
  categoryId: number
  unit: string
  defaultUnitPrice: number
  description: string
  preferredSupplier: string
  activeStatus: boolean
  createdDate?: string
}

interface FormErrors {
  itemName?: string
  itemCode?: string
  categoryId?: string
  unit?: string
  defaultUnitPrice?: string
  preferredSupplier?: string
}

interface Category {
  id: number
  name: string
  activeStatus: boolean
}

/* COMPONENT */
export default function PurchaseItemForm({
  itemId,
  categories,
  onClose,
  onSave,
}: {
  itemId: number | null
  categories: Category[]
  onClose: () => void
  onSave: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [formData, setFormData] = useState<FormData>({
    itemName: '',
    itemCode: '',
    categoryId: categories[0]?.id || 1,
    unit: 'KG',
    defaultUnitPrice: 0,
    description: '',
    preferredSupplier: '',
    activeStatus: true,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const isEdit = Boolean(itemId)

  useEffect(() => {
    const loadItem = async () => {
      if (!itemId) return
      try {
        const data = await getPurchaseItemById(itemId)
        setFormData({
          itemName: data.itemName,
          itemCode: data.itemCode || '',
          categoryId: data.categoryId,
          unit: data.unit,
          defaultUnitPrice: data.defaultUnitPrice || 0,
          description: data.description || '',
          preferredSupplier: data.preferredSupplier || '',
          activeStatus: data.activeStatus,
          createdDate: data.createdDate,
        })
      } catch (error) {
        console.error('Error loading item:', error)
        showAlert('Failed to load item data. Please try again.', 'error')
      }
    }
    loadItem()
  }, [itemId])

const validateForm = (): boolean => {
  const newErrors: FormErrors = {}

  if (!formData.itemName?.trim()) {
    newErrors.itemName = 'Item name is required'
  }

  if (!formData.categoryId || formData.categoryId === 0) {
    newErrors.categoryId = 'Category is required'
  }

  if (!formData.unit?.trim()) {
    newErrors.unit = 'Unit is required'
  }

  if (formData.defaultUnitPrice === undefined || formData.defaultUnitPrice < 0) {
    newErrors.defaultUnitPrice = 'Valid price is required (minimum 0)'
  }

  setErrors(newErrors)
  return Object.keys(newErrors).length === 0
}


  // ✅ FIXED: Added HTMLTextAreaElement support
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    const updatedValue = type === 'checkbox' ? checked : 
      name === 'categoryId' || name === 'defaultUnitPrice' ? Number(value) : value

    setFormData(prev => ({
      ...prev,
      [name]: updatedValue,
    }))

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

    const submitData = {
      id: isEdit ? Number(itemId!) : 0,
      itemName: formData.itemName.trim(),
      itemCode: formData.itemCode.trim(),
      categoryId: Number(formData.categoryId),
      unit: formData.unit.toUpperCase(), // Ensure uppercase
      defaultUnitPrice: Number(formData.defaultUnitPrice),
      description: formData.description.trim(),
      preferredSupplier: formData.preferredSupplier.trim(),
      activeStatus: formData.activeStatus,
      createdDate: formData.createdDate || now,
      modifiedDate: now,
    }

    if (isEdit && itemId) {
      await updatePurchaseItem(itemId, submitData)
    } else {
      await addPurchaseItem(submitData)
    }

    showAlert(
      `Purchase item ${isEdit ? 'updated' : 'created'} successfully`,
      'success'
    )

    setTimeout(() => {
      onClose()
      onSave()
    }, 1500)

  } catch (error: any) {
    console.error('Error in purchase item process:', error)
    showAlert(
      error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} purchase item`,
      'error'
    )
  } finally {
    setLoading(false)
  }
}


  const unitOptions = ['KG', 'LITER', 'PIECE', 'BOX', 'PACKET', 'CASE', 'DOZEN', 'GRAM', 'ML']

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
            {isEdit ? 'Edit Purchase Item' : 'Add Purchase Item'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* ... rest of your form JSX remains exactly the same ... */}
          {/* ITEM NAME & CODE */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
              <input
                name="itemName"
                value={formData.itemName}
                onChange={handleChange}
                maxLength={100}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.itemName && <p className="text-red-500 text-xs mt-1">{errors.itemName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Item Code</label>
              <input
                name="itemCode"
                value={formData.itemCode}
                onChange={handleChange}
                maxLength={50}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* CATEGORY & UNIT */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
               <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value={0}>Select Category</option>
                {/* ✅ Render dynamic categories */}
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="text-red-500 text-xs mt-1">{errors.categoryId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {unitOptions.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
              {errors.unit && <p className="text-red-500 text-xs mt-1">{errors.unit}</p>}
            </div>
          </div>

          {/* PRICE & SUPPLIER */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Price *</label>
              <input
                type="number"
                name="defaultUnitPrice"
                value={formData.defaultUnitPrice || ''}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.defaultUnitPrice && <p className="text-red-500 text-xs mt-1">{errors.defaultUnitPrice}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Supplier</label>
              <input
                name="preferredSupplier"
                value={formData.preferredSupplier}
                onChange={handleChange}
                maxLength={100}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              maxLength={500}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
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
