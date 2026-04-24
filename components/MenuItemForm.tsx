'use client'

import { useEffect, useState, useCallback } from 'react'
import { X, Trash2, Upload } from 'lucide-react'
import {
  addMenuItem,
  updateMenuItem,
  getMenuItemById,
  getAllMenuCategories,
  uploadMenuItemImage,
} from '@/app/services/api'
import Alert from './Alert'

interface Category {
  id: number
  name: string
  activeStatus: boolean
}

interface FormData {
  name: string
  menuCode: string
  categoryId: number
  basePrice: number
  offerPrice: number
  itemType: 'VEG' | 'NON_VEG'
  description: string
  kitchenSection: string
  isAvailable: boolean
  imageUrl: string
  activeStatus: boolean
  createdDate?: string
}

interface FormErrors {
  name?: string
  menuCode?: string
  categoryId?: string
  basePrice?: string
  offerPrice?: string
  kitchenSection?: string
}

export default function MenuItemForm({
  itemId,
  onClose,
  onSave,
}: {
  itemId: number | null
  onClose: () => void
  onSave: (id?: number) => void
}) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [showValidationErrors, setShowValidationErrors] = useState(false)
  const [currentItemId, setCurrentItemId] = useState<number | null>(itemId)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)

  const isEdit = Boolean(itemId)

  const showAlert = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }, [])

  const [formData, setFormData] = useState<FormData>({
    name: '',
    menuCode: '',
    categoryId: 0,
    basePrice: 0,
    offerPrice: 0,
    itemType: 'VEG',
    description: '',
    kitchenSection: '',
    isAvailable: true,
    imageUrl: '',
    activeStatus: true,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  // Validation function
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name?.trim()) newErrors.name = 'Name is required'
    if (!formData.menuCode?.trim()) newErrors.menuCode = 'Menu code is required'
    if (!formData.categoryId || formData.categoryId === 0) newErrors.categoryId = 'Category is required'
    if (!formData.basePrice || formData.basePrice <= 0) newErrors.basePrice = 'Base price must be greater than 0'
    if (!formData.offerPrice || formData.offerPrice <= 0) newErrors.offerPrice = 'Offer price must be greater than 0'
    if (formData.offerPrice > formData.basePrice) newErrors.offerPrice = 'Offer price cannot exceed base price'
    if (!formData.kitchenSection?.trim()) newErrors.kitchenSection = 'Kitchen section is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) {
        setShowValidationErrors(true)
        return
      }

      setLoading(true)

      try {

        if (!isEdit) {
          const now = new Date().toISOString()

          const createPayload = {
            name: formData.name,
            menuCode: formData.menuCode,
            categoryId: formData.categoryId,
            basePrice: formData.basePrice,
            offerPrice: formData.offerPrice,
            itemType: formData.itemType,
            description: formData.description,
            kitchenSection: formData.kitchenSection,
            isAvailable: formData.isAvailable,
            activeStatus: formData.activeStatus,
            createdDate: now,
            modifiedDate: now,
          }

          console.log('🟢 CREATE PAYLOAD:', createPayload)

          const createResponse = await addMenuItem(createPayload)
          const menuItemId = createResponse?.id

          if (!menuItemId) {
            throw new Error('MenuItem ID not returned from create API')
          }

          console.log('✅ Menu item created with ID:', menuItemId)
          setCurrentItemId(menuItemId)

          let serverImageUrl = ''

          if (selectedImageFile) {
            console.log('📤 Uploading image for menu item ID:', menuItemId)
            setUploadingImage(true)

            try {
              const uploadRes = await uploadMenuItemImage(
                menuItemId,
                selectedImageFile
              )

              serverImageUrl = typeof uploadRes === 'string'
                ? uploadRes
                : (uploadRes?.imageUrl || uploadRes?.url || '')

              console.log('✅ Image uploaded successfully:', serverImageUrl)

              if (serverImageUrl) {
                const updatePayload = {
                  ...createPayload,
                  id: menuItemId,
                  imageUrl: serverImageUrl,
                  modifiedDate: new Date().toISOString(),
                }

                console.log('🔄 Updating menu item with image URL:', updatePayload)
                await updateMenuItem(menuItemId, updatePayload)
                console.log('✅ Menu item updated with image URL')
              }
            } catch (uploadError) {
              console.error('⚠️ Image upload failed:', uploadError)
              showAlert('Menu item created but image upload failed. You can edit and upload later.', 'error')
            } finally {
              setUploadingImage(false)
            }
          }

          showAlert('Menu item created successfully', 'success')

          if (formData.imageUrl && formData.imageUrl.startsWith('blob:')) {
            URL.revokeObjectURL(formData.imageUrl)
          }

          setTimeout(() => {
            onClose()
            onSave(menuItemId)
          }, 1500)

          return
        }

        if (isEdit && itemId) {
          let finalImageUrl = formData.imageUrl

          if (selectedImageFile) {
            console.log('📤 Uploading new image for menu item ID:', itemId)
            setUploadingImage(true)

            try {
              const uploadRes = await uploadMenuItemImage(
                itemId,
                selectedImageFile
              )

              const serverImageUrl = typeof uploadRes === 'string'
                ? uploadRes
                : (uploadRes?.imageUrl || uploadRes?.url || '')

              if (serverImageUrl) {
                finalImageUrl = serverImageUrl
                console.log('✅ New image uploaded:', serverImageUrl)
              }
            } catch (uploadError) {
              console.error('⚠️ Image upload failed:', uploadError)
              showAlert('Failed to upload new image', 'error')
            } finally {
              setUploadingImage(false)
            }
          }

          if (finalImageUrl && finalImageUrl.startsWith('blob:')) {
            console.warn('⚠️ Blob URL detected, clearing it')
            finalImageUrl = ''
          }

          const updatePayload = {
            id: itemId,
            name: formData.name,
            menuCode: formData.menuCode,
            categoryId: formData.categoryId,
            basePrice: formData.basePrice,
            offerPrice: formData.offerPrice,
            itemType: formData.itemType,
            description: formData.description,
            kitchenSection: formData.kitchenSection,
            isAvailable: formData.isAvailable,
            activeStatus: formData.activeStatus,
            imageUrl: finalImageUrl,
            createdDate: formData.createdDate || new Date().toISOString(),
            modifiedDate: new Date().toISOString(),
          }

          console.log('🟡 UPDATE PAYLOAD:', updatePayload)

          await updateMenuItem(itemId, updatePayload)

          showAlert('Menu item updated successfully', 'success')

          // Clean up blob URL if it exists
          if (formData.imageUrl && formData.imageUrl.startsWith('blob:')) {
            URL.revokeObjectURL(formData.imageUrl)
          }

          setTimeout(() => {
            onClose()
            onSave()
          }, 1500)
        }
      } catch (error) {
        console.error('❌ Submit failed:', error)

        let errorMessage = 'Failed to save menu item'

        if (error instanceof Error) {
          if (error.message.includes('network') || error.message.includes('fetch')) {
            errorMessage = 'Network error. Please check your connection and try again.'
          } else if (error.message.includes('MenuItem ID not returned')) {
            errorMessage = 'Failed to create menu item. Server did not return item ID.'
          } else {
            errorMessage = `Failed to save: ${error.message}`
          }
        }

        showAlert(errorMessage, 'error')
      } finally {
        setLoading(false)
        setUploadingImage(false)
      }
    },
    [
      formData,
      isEdit,
      itemId,
      selectedImageFile,
      validateForm,
      onSave,
      onClose,
      showAlert,
    ]
  )


  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    let updatedValue: any = value
    if (type === 'checkbox') updatedValue = checked
    else if (name === 'categoryId' || name === 'basePrice' || name === 'offerPrice') {
      updatedValue = Number(value) || 0
    }

    setFormData(prev => ({ ...prev, [name]: updatedValue }))

    if (errors[name as keyof FormErrors] && showValidationErrors) {
      setErrors(prev => ({ ...prev, [name as keyof FormErrors]: undefined }))
    }
  }, [errors, showValidationErrors])

  const handleImageSelect = useCallback((file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      showAlert('Image size must be less than 2MB', 'error')
      return
    }
    if (!file.type.startsWith('image/')) {
      showAlert('Please select a valid image file', 'error')
      return
    }

    // Store the actual file for upload
    setSelectedImageFile(file)

    // Create blob URL ONLY for preview display
    const previewUrl = URL.createObjectURL(file)

    // Store preview URL separately, don't mix with actual imageUrl from server
    setFormData(prev => ({ ...prev, imageUrl: previewUrl }))
  }, [showAlert])

  const handleImageRemove = useCallback(() => {
    setSelectedImageFile(null)
    if (formData.imageUrl && formData.imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(formData.imageUrl)
    }
    setFormData(prev => ({ ...prev, imageUrl: '' }))
  }, [formData.imageUrl])

  // Load categories
  useEffect(() => {
    const loadMenuCategories = async () => {
      try {
        const res = await getAllMenuCategories()
        setCategories(res.filter((c: Category) => c.activeStatus))
      } catch (error) {
        console.error('Error loading Menu categories:', error)
        showAlert('Failed to load Menu categories. Please try again.', 'error')
      }
    }
    loadMenuCategories()
  }, [showAlert])

  // Load menu item for edit
  useEffect(() => {
    if (!itemId) return

    const loadMenuItem = async () => {
      try {
        const data = await getMenuItemById(itemId)
        setFormData({
          name: data.name || '',
          menuCode: data.menuCode || '',
          categoryId: data.categoryId || 0,
          basePrice: data.basePrice || 0,
          offerPrice: data.offerPrice || 0,
          itemType: data.itemType || 'VEG' as 'VEG' | 'NON_VEG',
          description: data.description || '',
          kitchenSection: data.kitchenSection || '',
          isAvailable: data.isAvailable ?? false,
          imageUrl: data.imageUrl || '',
          activeStatus: data.activeStatus ?? false,
          createdDate: data.createdDate,
        })
        setCurrentItemId(itemId)
      } catch (error) {
        console.error('Error loading menu item:', error)
        showAlert('Failed to load menu item data. Please try again.', 'error')
      }
    }
    loadMenuItem()
  }, [itemId, showAlert])

  // ✅ Auto-dismiss alert after 5 seconds (like EmployeeForm pattern)
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (formData.imageUrl && formData.imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(formData.imageUrl)
      }
    }
  }, [])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Edit Menu Item' : 'Add Menu Item'}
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

          {/* NAME & CODE */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                maxLength={100}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Menu Code *</label>
              <input
                name="menuCode"
                value={formData.menuCode}
                onChange={handleChange}
                maxLength={50}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.menuCode && (
                <p className="text-red-500 text-xs mt-1">{errors.menuCode}</p>
              )}
            </div>
          </div>

          {/* CATEGORY & TYPE */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                <option value={0}>Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              {showValidationErrors && errors.categoryId && (
                <p className="text-red-500 text-xs mt-1">{errors.categoryId}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Item Type</label>
              <select
                name="itemType"
                value={formData.itemType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                <option value="VEG">Vegetarian</option>
                <option value="NON_VEG">Non-Vegetarian</option>
              </select>
            </div>
          </div>

          {/* PRICES */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (₹) *</label>
              <input
                type="number"
                name="basePrice"
                value={formData.basePrice}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.basePrice && (
                <p className="text-red-500 text-xs mt-1">{errors.basePrice}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Offer Price (₹) *</label>
              <input
                type="number"
                name="offerPrice"
                value={formData.offerPrice}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              {showValidationErrors && errors.offerPrice && (
                <p className="text-red-500 text-xs mt-1">{errors.offerPrice}</p>
              )}
            </div>
          </div>

          {/* KITCHEN SECTION */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kitchen Section *</label>
            <input
              name="kitchenSection"
              value={formData.kitchenSection}
              onChange={handleChange}
              maxLength={100}
              placeholder="e.g., Tandoor, Main Kitchen, Grill"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
            {showValidationErrors && errors.kitchenSection && (
              <p className="text-red-500 text-xs mt-1">{errors.kitchenSection}</p>
            )}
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-vertical"
            />
          </div>

          {/* IMAGE UPLOAD */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Menu Item Image</label>

            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  handleImageSelect(file);
                  (e.target as HTMLInputElement).value = ''
                }
              }}
              className="hidden"
            />

            {!formData.imageUrl && (
              <label
                htmlFor="imageUpload"
                className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed rounded-lg transition-all w-full text-sm font-medium cursor-pointer border-gray-300 hover:border-primary-400 hover:bg-primary-50 text-gray-700 hover:text-primary-600"
              >
                <Upload className="h-5 w-5" />
                <span>Click to upload image</span>
              </label>
            )}

            {formData.imageUrl && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <img
                      src={formData.imageUrl}
                      alt="Menu item preview"
                      className="w-24 h-24 object-cover rounded-lg shadow-md border-2 border-gray-200"
                      loading="lazy"
                    />
                    <button
                      type="button"
                      onClick={handleImageRemove}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-all hover:scale-110"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 truncate max-w-[200px] font-mono">
                      {selectedImageFile?.name || formData.imageUrl.split('/').pop() || 'Preview'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs mt-2 text-gray-500">
              Max 2MB. Formats: JPG, PNG, WebP, GIF
            </p>
          </div> */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Menu Item Image</label>

            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  handleImageSelect(file);
                  (e.target as HTMLInputElement).value = ''
                }
              }}
              className="hidden"
            />

            {!formData.imageUrl && (
              <label
                htmlFor="imageUpload"
                className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed rounded-lg transition-all w-full text-sm font-medium cursor-pointer border-gray-300 hover:border-primary-400 hover:bg-primary-50 text-gray-700 hover:text-primary-600"
              >
                <Upload className="h-5 w-5" />
                <span>Click to upload image</span>
              </label>
            )}

            {formData.imageUrl && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <img
                      src={formData.imageUrl}
                      alt="Menu item preview"
                      className="w-24 h-24 object-cover rounded-lg shadow-md border-2 border-gray-200"
                      loading="lazy"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    className="flex-shrink-0 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-all hover:scale-110"
                    title="Remove image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 truncate mt-2 font-mono">
                  {selectedImageFile?.name || formData.imageUrl.split('/').pop() || 'Preview'}
                </p>
              </div>
            )}

            <p className="text-xs mt-2 text-gray-500">
              Max 2MB. Formats: JPG, PNG, WebP, GIF
            </p>
          </div>



          {/* CHECKBOXES */}
          <div className="flex gap-8 p-2 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="text-sm text-gray-700 font-medium">Available for Order</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="activeStatus"
                checked={formData.activeStatus}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="text-sm text-gray-700 font-medium">Active Status</label>
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={loading || uploadingImage}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {loading || uploadingImage ? (
                <>
                  <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {uploadingImage ? 'Uploading...' : 'Saving...'}
                </>
              ) : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
