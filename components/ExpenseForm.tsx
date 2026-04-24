'use client'

import { useEffect, useState, useCallback } from 'react'
import { X, Plus, Trash2, RotateCcw } from 'lucide-react'
import { 
  addExpense, 
  updateExpense, 
  getExpenseById, 
  getAllExpenseTypes 
} from '@/app/services/api'
import Alert from './Alert'

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'NET_BANKING', label: 'Net Banking' },
  { value: 'WALLET', label: 'Wallet' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
]

interface ExpenseType {
  id: number
  typeName: string
  description?: string
  activeStatus: boolean
}

interface ExpenseTypeDetail {
  id?: number
  expenseTypeId: number
  expenseTypeName?: string
  quantity: number
  description: string
  activeStatus: boolean
}

interface FormData {
  vendorName: string
  expenseDate: string
  amount: number
  paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'BANK_TRANSFER'
  items: ExpenseTypeDetail[]
}

interface FormErrors {
  vendorName?: string
  expenseDate?: string
  amount?: string
  items?: string
  [key: string]: string | undefined
}

interface ExpenseFormProps {
  expenseId: number | null
  onClose: () => void
  onSave: (id?: number) => void
}

export default function ExpenseForm({ expenseId, onClose, onSave }: ExpenseFormProps) {
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [showValidationErrors, setShowValidationErrors] = useState(false)
  const [expenseTypes, setExpenseTypes] = useState<ExpenseType[]>([])
  const [filteredTypes, setFilteredTypes] = useState<{ [key: number]: ExpenseType[] }>({})
  const [showDropdown, setShowDropdown] = useState<{ [key: number]: boolean }>({})

  const isEdit = Boolean(expenseId)

  const showAlert = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }, [])

  const [formData, setFormData] = useState<FormData>({
    vendorName: '',
    expenseDate: new Date().toISOString().split('T')[0],
    amount: 0,
    paymentMethod: 'CASH',
    items: [
      {
        expenseTypeId: 0,
        expenseTypeName: '',
        quantity: 1,
        description: '',
        activeStatus: true,
      },
    ],
  })

  const [errors, setErrors] = useState<FormErrors>({})

  // Get expense type name helper
  const getExpenseTypeName = useCallback((expenseTypeId: number): string => {
    const type = expenseTypes.find(t => t.id === expenseTypeId)
    return type ? type.typeName : 'Unknown'
  }, [expenseTypes])

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.vendorName?.trim()) {
      newErrors.vendorName = 'Vendor name is required'
    }

    if (!formData.expenseDate) {
      newErrors.expenseDate = 'Expense date is required'
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0'
    }

    // Validate items
    if (formData.items.length === 0) {
      newErrors.items = 'At least one expense type is required'
    } else {
      let hasItemError = false
      formData.items.forEach((item, index) => {
        if (!item.expenseTypeName?.trim()) {
          newErrors[`items.${index}.expenseTypeName`] = 'Expense type is required'
          hasItemError = true
        }
        if (!item.expenseTypeId || item.expenseTypeId === 0) {
          newErrors[`items.${index}.expenseTypeId`] = 'Please select a valid expense type'
          hasItemError = true
        }
        if (!item.quantity || item.quantity <= 0) {
          newErrors[`items.${index}.quantity`] = 'Quantity must be greater than 0'
          hasItemError = true
        }
      })
      if (hasItemError) {
        newErrors.items = 'Please fix item errors'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      setShowValidationErrors(true)
      showAlert('Please fix all validation errors', 'error')
      return
    }

    setLoading(true)
    try {
      const backendPayload = {
        id: expenseId || 0,
        vendorName: formData.vendorName,
        expenseDate: formData.expenseDate,
        amount: formData.amount,
        paymentMethod: formData.paymentMethod,
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        expenseTypeDetail: formData.items.map(item => ({
          id: item.id || 0,
          expenseTypeId: item.expenseTypeId,
          quantity: item.quantity,
          description: item.description || '',
          activeStatus: item.activeStatus,
        })),
      }

      console.log(isEdit ? 'UPDATE PAYLOAD:' : 'CREATE PAYLOAD:', backendPayload)

      let savedId: number | undefined
      if (isEdit && expenseId) {
        await updateExpense(expenseId, backendPayload)
        savedId = expenseId
        showAlert('Expense updated successfully', 'success')
      } else {
        const response = await addExpense(backendPayload)
        savedId = response?.id
        showAlert('Expense created successfully', 'success')
      }

      setTimeout(() => {
        onClose()
        onSave(savedId)
      }, 1500)
    } catch (error) {
      console.error('Submit failed:', error)
      let errorMessage = 'Failed to save expense'
      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.'
        } else {
          errorMessage = `Failed to save: ${error.message}`
        }
      }
      showAlert(errorMessage, 'error')
    } finally {
      setLoading(false)
    }
  }, [formData, isEdit, expenseId, validateForm, onSave, onClose, showAlert])

  // Handle input changes
  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    let updatedValue: any = value

    if (name === 'amount') {
      updatedValue = Number(value) || 0
    }

    setFormData(prev => ({
      ...prev,
      [name]: updatedValue
    }))

    if (errors[name] && showValidationErrors) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }))
    }
  }, [errors, showValidationErrors])

  // Handle expense type search
  const handleTypeSearch = useCallback((index: number, searchTerm: string) => {
    setFormData(prev => {
      const newItems = [...prev.items]
      newItems[index] = {
        ...newItems[index],
        expenseTypeName: searchTerm
      }
      return {
        ...prev,
        items: newItems
      }
    })

    if (searchTerm.trim()) {
      const filtered = expenseTypes.filter(type =>
        type.typeName.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredTypes(prev => ({ ...prev, [index]: filtered }))
      setShowDropdown(prev => ({ ...prev, [index]: true }))
    } else {
      setShowDropdown(prev => ({ ...prev, [index]: false }))
    }
  }, [expenseTypes])

  // Handle expense type selection
  const handleTypeSelect = useCallback((index: number, selectedType: ExpenseType) => {
    setFormData(prev => {
      const newItems = [...prev.items]
      newItems[index] = {
        ...newItems[index],
        expenseTypeName: selectedType.typeName,
        expenseTypeId: selectedType.id,
      }
      return {
        ...prev,
        items: newItems
      }
    })

    setShowDropdown(prev => ({ ...prev, [index]: false }))

    // Clear item-specific errors
    if (showValidationErrors) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[`items.${index}.expenseTypeName`]
        delete newErrors[`items.${index}.expenseTypeId`]
        
        const hasAnyItemError = Object.keys(newErrors).some(key => key.startsWith('items.'))
        if (!hasAnyItemError) {
          delete newErrors.items
        }
        return newErrors
      })
    }
  }, [showValidationErrors])

  // Handle item change
  const handleItemChange = useCallback((index: number, field: keyof ExpenseTypeDetail, value: any) => {
    setFormData(prev => {
      const newItems = [...prev.items]
      newItems[index] = {
        ...newItems[index],
        [field]: value
      }
      return {
        ...prev,
        items: newItems
      }
    })

    if (showValidationErrors && errors[`items.${index}.${field}`]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[`items.${index}.${field}`]
        
        const hasAnyItemError = Object.keys(newErrors).some(key => key.startsWith('items.'))
        if (!hasAnyItemError) {
          delete newErrors.items
        }
        return newErrors
      })
    }
  }, [errors, showValidationErrors])

  // Clear item
  const clearItem = useCallback((index: number) => {
    setFormData(prev => {
      const newItems = [...prev.items]
      newItems[index] = {
        expenseTypeId: 0,
        expenseTypeName: '',
        quantity: 1,
        description: '',
        activeStatus: true,
      }
      return {
        ...prev,
        items: newItems
      }
    })

    if (showValidationErrors) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[`items.${index}.expenseTypeName`]
        delete newErrors[`items.${index}.expenseTypeId`]
        delete newErrors[`items.${index}.quantity`]
        delete newErrors.items
        return newErrors
      })
    }
  }, [showValidationErrors])

  const addItem = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          expenseTypeId: 0,
          expenseTypeName: '',
          quantity: 1,
          description: '',
          activeStatus: true,
        },
      ],
    }))
  }, [])

  // Remove item
  const removeItem = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
  }, [])

  // Load expense types
  useEffect(() => {
    const loadData = async () => {
      try {
        const typesData = await getAllExpenseTypes()
        setExpenseTypes(typesData)
      } catch (error) {
        console.error('Error loading data:', error)
        showAlert('Failed to load expense types', 'error')
      }
    }
    loadData()
  }, [showAlert])

  // Load expense data for edit
  useEffect(() => {
    if (!expenseId || expenseTypes.length === 0) return

    const loadExpense = async () => {
      try {
        const data = await getExpenseById(expenseId)

        const formattedItems: ExpenseTypeDetail[] = data.expenseTypeDetail?.map((detail: any) => {
          const typeItem = expenseTypes.find(type => type.id === detail.expenseTypeId)
          return {
            id: detail.id,
            expenseTypeName: typeItem?.typeName || '',
            expenseTypeId: detail.expenseTypeId,
            quantity: detail.quantity,
            description: detail.description || '',
            activeStatus: detail.activeStatus,
          }
        }) || []

        setFormData({
          vendorName: data.vendorName || '',
          expenseDate: data.expenseDate ? data.expenseDate.split('T')[0] : '',
          amount: data.amount || 0,
          paymentMethod: data.paymentMethod?.toUpperCase() || 'CASH',
          items: formattedItems.length > 0 ? formattedItems : [
            {
              expenseTypeId: 0,
              expenseTypeName: '',
              quantity: 1,
              description: '',
              activeStatus: true,
            },
          ],
        })
      } catch (error) {
        console.error('Error loading expense:', error)
        showAlert('Failed to load expense data', 'error')
      }
    }

    loadExpense()
  }, [expenseId, expenseTypes, showAlert])

  // Auto-dismiss alert
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* VENDOR INFORMATION */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vendor Name *
              </label>
              <input
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                maxLength={100}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Enter vendor name"
              />
              {showValidationErrors && errors.vendorName && (
                <p className="text-red-500 text-xs mt-1">{errors.vendorName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expense Date *
              </label>
              <input
                type="date"
                name="expenseDate"
                value={formData.expenseDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.expenseDate && (
                <p className="text-red-500 text-xs mt-1">{errors.expenseDate}</p>
              )}
            </div>
          </div>

          {/* EXPENSE DETAILS */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Amount *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="18000"
              />
              {showValidationErrors && errors.amount && (
                <p className="text-red-500 text-xs mt-1">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Method *
              </label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                {PAYMENT_METHOD_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* EXPENSE TYPE ITEMS */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Expense Type Details</h3>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 px-4 py-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg font-medium transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </div>

            {showValidationErrors && errors.items && (
              <p className="text-red-500 text-sm mb-3">{errors.items}</p>
            )}

            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="grid grid-cols-12 gap-3">
                    {/* Expense Type with Autocomplete */}
                    <div className="col-span-5 relative">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Expense Type *
                      </label>
                      <input
                        value={item.expenseTypeName}
                        onChange={(e) => handleTypeSearch(index, e.target.value)}
                        onFocus={() => {
                          if (item.expenseTypeName) {
                            handleTypeSearch(index, item.expenseTypeName)
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => {
                            setShowDropdown(prev => ({ ...prev, [index]: false }))
                          }, 200)
                        }}
                        placeholder="Type to search..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        autoComplete="off"
                      />
                      {showDropdown[index] && filteredTypes[index]?.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {filteredTypes[index].map(type => (
                            <div
                              key={type.id}
                              onMouseDown={(e) => {
                                e.preventDefault()
                                handleTypeSelect(index, type)
                              }}
                              className="px-4 py-3 hover:bg-primary-50 cursor-pointer border-b last:border-b-0"
                            >
                              <div className="font-medium text-gray-900">{type.typeName}</div>
                              {type.description && (
                                <div className="text-xs text-gray-500 mt-1">{type.description}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {showValidationErrors && errors[`items.${index}.expenseTypeName`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`items.${index}.expenseTypeName`]}</p>
                      )}
                    </div>

                    {/* Quantity */}
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                        min={1}
                        step={1}
                        placeholder="10"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      />
                      {showValidationErrors && errors[`items.${index}.quantity`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`items.${index}.quantity`]}</p>
                      )}
                    </div>

                    {/* Description */}
                    <div className="col-span-4">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                      <input
                        value={item.description}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        placeholder="Wooden dining chairs"
                        maxLength={200}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Actions */}
                    <div className="col-span-1 flex items-end justify-center pb-2">
                      {formData.items.length > 1 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => clearItem(index)}
                            className="text-orange-600 hover:text-orange-800 hover:bg-orange-50 p-2 rounded-lg transition-colors mr-1"
                            title="Clear item"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-colors"
                            title="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => clearItem(index)}
                          className="text-orange-600 hover:text-orange-800 hover:bg-orange-50 p-2 rounded-lg transition-colors"
                          title="Clear item"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </span>
              ) : (
                isEdit ? 'Update Expense' : 'Create Expense'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
