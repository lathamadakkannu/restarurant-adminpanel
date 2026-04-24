"use client"

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { getAllTables, deleteTable } from '../services/api'
import TableForm from '@/components/TableForm'
import ConfirmModal from '@/components/ConfirmModal'
import Alert from '@/components/Alert'
import SearchInput from '@/components/SearchInput'
import TablesList from '@/components/TableList'
import { ITEMS_PER_PAGE } from '@/utils/constants'
import Pagination from '@/utils/pagination/pagination'

export interface Table {
  id: string
  floorId: number
  floorName?: string // Add floor name
  employeeId: number
  employeeName?: string // Add employee name
  tableNumber: string
  tableStatus: 'FREE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'PARTIALLY_OCCUPIED'
  totalAmount: number
  capacity: number
  occupiedSeats: number
  activeSessions: number
  activeStatus: boolean
  createdDate?: string
  modifiedDate?: string
}

export default function TablesPage() {
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ message, type })
  }

  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)

  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = ITEMS_PER_PAGE

  const [showForm, setShowForm] = useState(false)
  const [editingTableId, setEditingTableId] = useState<number | null>(null)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    fetchTables()
  }, [])

  useEffect(() => {
    setCurrentPage(0)
  }, [searchQuery])

  const fetchTables = async () => {
    setLoading(true)
    try {
      const data = await getAllTables()
      const mapped = data.map((item: any) => ({
        id: String(item.id),
        floorId: item.floorId,
        floorName: item.floorName || '', // Make sure API returns this
        employeeId: item.employeeId,
        employeeName: item.employeeName || '', // Make sure API returns this
        tableNumber: item.tableNumber,
        tableStatus: item.tableStatus,
        totalAmount: item.totalAmount || 0,
        capacity: item.capacity,
        occupiedSeats: item.occupiedSeats,
        activeSessions: item.activeSessions || 0,
        activeStatus: item.activeStatus,
        createdDate: item.createdDate,
        modifiedDate: item.modifiedDate,
      }))
      setTables(mapped)
      setCurrentPage(0)
    } catch (err) {
      console.error(err)
      setTables([])
    } finally {
      setLoading(false)
    }
  }

 const filteredTables = tables.filter((table) => {
  if (!searchQuery) return true
  
  const searchLower = searchQuery.toLowerCase()
  
  return (
    table.tableNumber.toLowerCase().includes(searchLower) 
  )
})


  const indexOfLast = (currentPage + 1) * itemsPerPage
  const indexOfFirst = currentPage * itemsPerPage
  const currentTables = filteredTables.slice(indexOfFirst, indexOfLast)
  const pageCount = Math.ceil(filteredTables.length / itemsPerPage)

  const handleAdd = () => {
    setEditingTableId(null)
    setShowForm(true)
  }

  const handleEdit = (table: Table) => {
    setEditingTableId(Number(table.id))
    setShowForm(true)
  }

  const handleDeleteClick = (id: string) => {
    setDeleteId(id)
    setShowConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      await deleteTable(Number(deleteId))
      fetchTables()
      showAlert('Table deleted successfully', 'success')
    } catch (error) {
      showAlert('Failed to delete table', 'error')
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
    setEditingTableId(null)
    fetchTables()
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
          <h1 className="text-3xl font-bold">Tables</h1>
          <p className="text-gray-600 mt-1">Manage restaurant tables</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Add Table
        </button>
      </div>

      {/* Search Input */}
      <div className="mb-6">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by table number..."
          className=""
        />
      </div>

      {/* Form */}
      {showForm && (
        <TableForm
          tableId={editingTableId}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      {/* Tables List */}
      <TablesList
        tables={currentTables}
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
        title="Delete Table"
        message="Are you sure you want to delete this table? This action cannot be undone."
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
