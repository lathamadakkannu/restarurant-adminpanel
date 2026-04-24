'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { X, Plus, Trash2, RotateCcw } from 'lucide-react'
import {
  addPurchase,
  updatePurchase,
  getPurchaseById,
  getAllPurchaseItems,
  getAllPurchaseCategories,
} from '@/app/services/api'
import Alert from './Alert'

const PAYMENT_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SUCCESS', label: 'Success' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUND_REQUESTED', label: 'Refund Requested' },
  { value: 'REFUNDED', label: 'Refunded' }
]

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'NET_BANKING', label: 'Net Banking' },
  { value: 'WALLET', label: 'Wallet' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' }
]

interface PurchaseItemMaster {
  id: number
  itemName: string
  itemCode?: string
  categoryId: number
  category?: string
  unit: string
  defaultUnitPrice: number
  description?: string
  preferredSupplier?: string
  isActive: boolean
  activeStatus?: boolean
}

interface Category {
  id: number
  name: string
  activeStatus: boolean
}

interface PurchaseItem {
  id?: number
  itemName: string
  itemCode?: string
  category: string
  categoryId: number
  purchaseItemId: number
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
}

interface FormData {
  supplierName: string
  supplierContact: string
  purchaseDate: string
  taxAmount: number
  discountAmount: number
  paymentStatus: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'REFUND_REQUESTED' | 'REFUNDED'
  paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'BANK_TRANSFER'
  notes: string
  items: PurchaseItem[]
}

interface FormErrors {
  supplierName?: string
  supplierContact?: string
  purchaseDate?: string
  taxAmount?: string
  discountAmount?: string
  items?: string
  [key: string]: string | undefined
}

interface PurchaseFormProps {
  purchaseId: number | null
  onClose: () => void
  onSave: (id?: number) => void
}

export default function PurchaseForm({ purchaseId, onClose, onSave }: PurchaseFormProps) {
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [showValidationErrors, setShowValidationErrors] = useState(false)
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItemMaster[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredItems, setFilteredItems] = useState<{ [key: number]: PurchaseItemMaster[] }>({})
  const [showDropdown, setShowDropdown] = useState<{ [key: number]: boolean }>({})

  const isEdit = Boolean(purchaseId)

  const showAlert = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }, [])

  const [formData, setFormData] = useState<FormData>({
    supplierName: '',
    supplierContact: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    taxAmount: 0,
    discountAmount: 0,
    paymentStatus: 'PENDING',
    paymentMethod: 'CASH',
    notes: '',
    items: [
      {
        itemName: '',
        category: '',
        categoryId: 0,
        purchaseItemId: 0,
        quantity: 1,
        unit: 'KG',
        unitPrice: 0,
        totalPrice: 0,
      },
    ],
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const getCategoryName = useCallback((categoryId: number): string => {
    const category = categories.find((cat) => cat.id === categoryId)
    return category ? category.name : 'Unknown'
  }, [categories])

  // ✅ FIX 1: Calculate subtotal and grand total with useMemo to ensure reactivity
  const subtotal = useMemo(() => {
    return formData.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
  }, [formData.items])

  const grandTotal = useMemo(() => {
    return subtotal + formData.taxAmount - formData.discountAmount
  }, [subtotal, formData.taxAmount, formData.discountAmount])

  // ✅ FIX 2: Get already selected item IDs (excluding current row being edited)
  const getAlreadySelectedItemIds = useCallback((currentIndex: number): number[] => {
    return formData.items
      .filter((item, idx) => idx !== currentIndex && item.purchaseItemId > 0)
      .map(item => item.purchaseItemId)
  }, [formData.items])

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.supplierName?.trim()) {
      newErrors.supplierName = 'Supplier name is required'
    }

    if (!formData.supplierContact?.trim()) {
      newErrors.supplierContact = 'Contact number is required'
    } else if (!/^[0-9]{10}$/.test(formData.supplierContact.replace(/\s/g, ''))) {
      newErrors.supplierContact = 'Contact must be 10 digits'
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = 'Purchase date is required'
    }

    if (formData.items.length === 0) {
      newErrors.items = 'At least one item is required'
    } else {
      let hasItemError = false
      formData.items.forEach((item, index) => {
        if (!item.itemName?.trim()) {
          newErrors[`items.${index}.itemName`] = 'Item name is required'
          hasItemError = true
        }
        if (!item.purchaseItemId || item.purchaseItemId === 0) {
          newErrors[`items.${index}.purchaseItemId`] = 'Please select a valid item'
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

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) {
        setShowValidationErrors(true)
        showAlert('Please fix all validation errors', 'error')
        return
      }

      setLoading(true)

      try {
        // ✅ Use the reactive grandTotal directly
        const backendPayload = {
          id: purchaseId || undefined,
          supplierName: formData.supplierName,
          supplierContact: formData.supplierContact,
          purchaseDate: formData.purchaseDate,
          createdById: 1,
          taxAmount: formData.taxAmount,
          discountAmount: formData.discountAmount,
          totalAmount: grandTotal,
          paymentStatus: formData.paymentStatus,
          paymentMethod: formData.paymentMethod,
          notes: formData.notes,
          purchaseItemDetails: formData.items.map((item) => ({
            id: item.id || 0,
            purchaseItemId: item.purchaseItemId,
            categoryId: item.categoryId,
            unit: item.unit,
            quantity: item.quantity,
            defaultUnitPrice: item.unitPrice,
            subTotal: item.totalPrice,
          })),
        }

        console.log(isEdit ? '🟡 UPDATE PAYLOAD:' : '🟢 CREATE PAYLOAD:', {
          ...backendPayload,
          calculationBreakdown: {
            subtotal: subtotal,
            tax: formData.taxAmount,
            discount: formData.discountAmount,
            finalTotal: grandTotal
          },
          itemBreakdown: backendPayload.purchaseItemDetails.map((item, idx) => ({
            index: idx,
            id: item.id,
            isNewItem: item.id === 0,
            purchaseItemId: item.purchaseItemId,
            itemName: formData.items[idx]?.itemName,
            calculation: `${item.quantity} × ₹${item.defaultUnitPrice} = ₹${item.subTotal}`
          }))
        })

        let savedId: number | undefined

        if (isEdit && purchaseId) {
          await updatePurchase(purchaseId, backendPayload)
          savedId = purchaseId
          showAlert('Purchase updated successfully', 'success')
        } else {
          const response = await addPurchase(backendPayload)
          savedId = response?.id
          showAlert('Purchase created successfully', 'success')
        }

        setTimeout(() => {
          onClose()
          onSave(savedId)
        }, 1500)
      } catch (error) {
        console.error('❌ Submit failed:', error)

        let errorMessage = 'Failed to save purchase'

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
    },
    [formData, isEdit, purchaseId, validateForm, grandTotal, subtotal, onSave, onClose, showAlert]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target

      let updatedValue: any = value
      if (name === 'taxAmount' || name === 'discountAmount') {
        updatedValue = Number(value) || 0
      }

      setFormData((prev) => ({ ...prev, [name]: updatedValue }))

      if (errors[name] && showValidationErrors) {
        setErrors((prev) => ({ ...prev, [name]: undefined }))
      }
    },
    [errors, showValidationErrors]
  )

  // ✅ FIX 3: Filter out already selected items from dropdown
  const handleItemSearch = useCallback(
    (index: number, searchTerm: string) => {
      setFormData((prev) => {
        const newItems = [...prev.items]
        newItems[index] = { ...newItems[index], itemName: searchTerm }
        return { ...prev, items: newItems }
      })

      if (searchTerm.trim()) {
        const alreadySelectedIds = getAlreadySelectedItemIds(index)

        const filtered = purchaseItems.filter(
          (item) =>
            // Filter by search term
            (item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()))) &&
            // ✅ Exclude already selected items
            !alreadySelectedIds.includes(item.id)
        )

        setFilteredItems((prev) => ({ ...prev, [index]: filtered }))
        setShowDropdown((prev) => ({ ...prev, [index]: true }))
      } else {
        setShowDropdown((prev) => ({ ...prev, [index]: false }))
      }
    },
    [purchaseItems, getAlreadySelectedItemIds]
  )

  const handleItemSelect = useCallback(
    (index: number, selectedItem: PurchaseItemMaster) => {
      setFormData((prev) => {
        const newItems = [...prev.items]
        const currentQuantity = newItems[index]?.quantity || 1
        const total = currentQuantity * selectedItem.defaultUnitPrice

        newItems[index] = {
          ...newItems[index],
          itemName: selectedItem.itemName,
          itemCode: selectedItem.itemCode,
          category: getCategoryName(selectedItem.categoryId),
          categoryId: selectedItem.categoryId,
          purchaseItemId: selectedItem.id,
          unit: selectedItem.unit,
          unitPrice: selectedItem.defaultUnitPrice,
          totalPrice: total,
        }

        return { ...prev, items: newItems }
      })

      setShowDropdown((prev) => ({ ...prev, [index]: false }))

      if (showValidationErrors) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors[`items.${index}.itemName`]
          delete newErrors[`items.${index}.purchaseItemId`]

          const hasAnyItemError = Object.keys(newErrors).some(key => key.startsWith('items.'))
          if (!hasAnyItemError) {
            delete newErrors.items
          }

          return newErrors
        })
      }
    },
    [getCategoryName, showValidationErrors]
  )

  const handleItemChange = useCallback(
    (index: number, field: keyof PurchaseItem, value: any) => {
      setFormData((prev) => {
        const newItems = [...prev.items]
        newItems[index] = { ...newItems[index], [field]: value }

        if (field === 'quantity' || field === 'unitPrice') {
          const quantity = field === 'quantity' ? Number(value) : newItems[index].quantity
          const unitPrice = field === 'unitPrice' ? Number(value) : newItems[index].unitPrice
          newItems[index].totalPrice = quantity * unitPrice
        }

        return { ...prev, items: newItems }
      })

      if (showValidationErrors && errors[`items.${index}.${field}`]) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors[`items.${index}.${field}`]

          const hasAnyItemError = Object.keys(newErrors).some(key => key.startsWith('items.'))
          if (!hasAnyItemError) {
            delete newErrors.items
          }

          return newErrors
        })
      }
    },
    [errors, showValidationErrors]
  )

  const clearItem = useCallback((index: number) => {
    setFormData((prev) => {
      const newItems = [...prev.items]
      newItems[index] = {
        itemName: '',
        category: '',
        categoryId: 0,
        purchaseItemId: 0,
        quantity: 1,
        unit: 'KG',
        unitPrice: 0,
        totalPrice: 0,
      }
      return { ...prev, items: newItems }
    })

    if (showValidationErrors) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[`items.${index}.itemName`]
        delete newErrors[`items.${index}.purchaseItemId`]
        delete newErrors[`items.${index}.quantity`]
        delete newErrors[`items.${index}.unitPrice`]
        delete newErrors.items
        return newErrors
      })
    }
  }, [showValidationErrors])

  const addItem = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemName: '',
          category: '',
          categoryId: 0,
          purchaseItemId: 0,
          quantity: 1,
          unit: 'KG',
          unitPrice: 0,
          totalPrice: 0,
        },
      ],
    }))
  }, [])

  const removeItem = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        const [itemsData, categoriesData] = await Promise.all([
          getAllPurchaseItems(),
          getAllPurchaseCategories(),
        ])
        setPurchaseItems(itemsData)
        setCategories(categoriesData)
      } catch (error) {
        console.error('Error loading data:', error)
        showAlert('Failed to load purchase items or categories', 'error')
      }
    }
    loadData()
  }, [showAlert])

  useEffect(() => {
    if (!purchaseId || purchaseItems.length === 0 || categories.length === 0) return

    const loadPurchase = async () => {
      try {
        const data = await getPurchaseById(purchaseId)

        const formattedItems: PurchaseItem[] =
          data.purchaseItemDetails?.map((detail: any) => {
            const masterItem = purchaseItems.find((item) => item.id === detail.purchaseItemId)

            return {
              id: detail.id,
              itemName: masterItem?.itemName || '',
              itemCode: masterItem?.itemCode || '',
              category: getCategoryName(detail.categoryId),
              categoryId: detail.categoryId,
              purchaseItemId: detail.purchaseItemId,
              quantity: detail.quantity,
              unit: detail.unit,
              unitPrice: detail.defaultUnitPrice,
              totalPrice: detail.subTotal || detail.quantity * detail.defaultUnitPrice,
            }
          }) || []

        setFormData({
          supplierName: data.supplierName || '',
          supplierContact: data.supplierContact || '',
          purchaseDate: data.purchaseDate ? data.purchaseDate.split('T')[0] : '',
          taxAmount: data.taxAmount || 0,
          discountAmount: data.discountAmount || 0,
          paymentStatus: data.paymentStatus?.toUpperCase() || 'PENDING',
          paymentMethod: data.paymentMethod?.toUpperCase() || 'CASH',
          notes: data.notes || '',
          items: formattedItems.length > 0 ? formattedItems : [
            {
              itemName: '',
              category: '',
              categoryId: 0,
              purchaseItemId: 0,
              quantity: 1,
              unit: 'KG',
              unitPrice: 0,
              totalPrice: 0,
            },
          ],
        })
      } catch (error) {
        console.error('Error loading purchase:', error)
        showAlert('Failed to load purchase data', 'error')
      }
    }

    loadPurchase()
  }, [purchaseId, purchaseItems, categories, getCategoryName, showAlert])

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Edit Purchase' : 'Add Purchase'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Supplier Name *
              </label>
              <input
                name="supplierName"
                value={formData.supplierName}
                onChange={handleChange}
                maxLength={50}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Enter supplier name"
              />
              {showValidationErrors && errors.supplierName && (
                <p className="text-red-500 text-xs mt-1">{errors.supplierName}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Supplier Contact *
              </label>
              <input
                name="supplierContact"
                value={formData.supplierContact}
                onChange={handleChange}
                maxLength={10}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Enter contact number"
              />
              {showValidationErrors && errors.supplierContact && (
                <p className="text-red-500 text-xs mt-1">{errors.supplierContact}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Date *
              </label>
              <input
                type="date"
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.purchaseDate && (
                <p className="text-red-500 text-xs mt-1">{errors.purchaseDate}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tax Amount (₹)
              </label>
              <input
                type="number"
                name="taxAmount"
                value={formData.taxAmount}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="30"
              />
              {showValidationErrors && errors.taxAmount && (
                <p className="text-red-500 text-xs mt-1">{errors.taxAmount}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount Amount (₹)
              </label>
              <input
                type="number"
                name="discountAmount"
                value={formData.discountAmount}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="10"
              />
              {showValidationErrors && errors.discountAmount && (
                <p className="text-red-500 text-xs mt-1">{errors.discountAmount}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Status
              </label>
              <select
                name="paymentStatus"
                value={formData.paymentStatus}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                {PAYMENT_STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Method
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={2}
              maxLength={500}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-vertical"
              placeholder="Vegetables and rice purchase for kitchen"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Purchase Items</h3>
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
                    <div className="col-span-4 relative">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Item Name *
                      </label>
                      <input
                        value={item.itemName}
                        onChange={(e) => handleItemSearch(index, e.target.value)}
                        onFocus={() => {
                          if (item.itemName) {
                            handleItemSearch(index, item.itemName)
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => setShowDropdown((prev) => ({ ...prev, [index]: false })), 200)
                        }}
                        placeholder="Type to search..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        autoComplete="off"
                      />

                      {showDropdown[index] && filteredItems[index]?.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {filteredItems[index].map((masterItem) => (
                            <div
                              key={masterItem.id}
                              onMouseDown={(e) => {
                                e.preventDefault()
                                handleItemSelect(index, masterItem)
                              }}
                              className="px-4 py-3 hover:bg-primary-50 cursor-pointer border-b last:border-b-0"
                            >
                              <div className="font-medium text-gray-900">{masterItem.itemName}</div>
                              <div className="text-xs text-gray-500 mt-1">
                                Code: {masterItem.itemCode || 'N/A'} | Price: ₹
                                {masterItem.defaultUnitPrice}/{masterItem.unit}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ✅ Show message when no items available (all selected) */}
                      {showDropdown[index] && filteredItems[index]?.length === 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg px-4 py-3 text-sm text-gray-500">
                          No available items (already selected or not found)
                        </div>
                      )}

                      {showValidationErrors && errors[`items.${index}.itemName`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`items.${index}.itemName`]}</p>
                      )}
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                      <input
                        value={item.category}
                        readOnly
                        placeholder="Auto"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                        min="1"
                        step="1"
                        placeholder="1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      />
                      {showValidationErrors && errors[`items.${index}.quantity`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`items.${index}.quantity`]}</p>
                      )}
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Unit</label>
                      <select
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                      >
                        <option value="KG">KG</option>
                        <option value="LITRE">L</option>
                        <option value="PIECE">PC</option>
                        <option value="BOX">Box</option>
                      </select>
                    </div>

                    {/* <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Price *</label>
                      <input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                        min="0"
                        step="1"
                        placeholder="0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      />
                      {showValidationErrors && errors[`items.${index}.unitPrice`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`items.${index}.unitPrice`]}</p>
                      )}
                    </div> */}

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Price
                      </label>
                      <input
                        type="number"
                        value={item.unitPrice}
                        readOnly
                        placeholder="Auto"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                      />
                    </div>


                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Total</label>
                      <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg font-semibold text-gray-900 text-sm flex items-center h-[42px]">
                        ₹{item.totalPrice.toFixed(2)}
                      </div>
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

          {/* ✅ FIX 4: Updated Summary with reactive values */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-lg border border-gray-200">
            <div className="flex justify-end">
              <div className="text-right space-y-2 min-w-[250px]">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal:</span>
                  <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax:</span>
                  <span className="font-medium">₹{formData.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Discount:</span>
                  <span className="font-medium">-₹{formData.discountAmount.toFixed(2)}</span>
                </div>
                <div className="border-t-2 border-gray-300 pt-2 mt-2">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Grand Total:</span>
                    <span>₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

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
              ) : isEdit ? (
                'Update Purchase'
              ) : (
                'Create Purchase'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
