import axios from 'axios'

export const API_URL = process.env.NEXT_PUBLIC_API_URL

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const multipartApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});



// Role Management 

export const addRole = async (data: any) => {
  try {
    const response = await api.post('/api/public/role/add', data)
    return response.data
  } catch (error) {
    console.error('Add role failed:', error)
    throw error
  }
}

export const deleteRole = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/role/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete role failed:', error)
    throw error
  }
}

export const getAllRoles = async () => {
  try {
    const response = await api.get('/api/public/role/getAll')
    return response.data
  } catch (error) {
    console.error('Get roles failed:', error)
    return []
  }
}

export const getRoleById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/role/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get role failed:', error)
    throw error
  }
}

export const updateRole = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/role/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update role failed:', error)
    throw error
  }
}

//User Management

export const addEmployee = async (data: any) => {
  try {
    const response = await api.post('/api/public/employee/add', data)
    return response.data
  } catch (error) {
    console.error('Add employee failed:', error)
    throw error
  }
}

export const deleteEmployee = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/employee/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete employee failed:', error)
    throw error
  }
}

export const getAllEmployee = async () => {
  try {
    const response = await api.get('/api/public/employee/getAll')
    return response.data
  } catch (error) {
    console.error('Get employees failed:', error)
    return []
  }
}

export const getEmployeeById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/employee/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get employee failed:', error)
    throw error
  }
}

export const updateEmployee = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/employee/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update employee failed:', error)
    throw error
  }
}

//Menu Item Management

export const addMenuItem = async (data: any) => {
  try {
    const response = await api.post('/api/public/menuItems/add', data)
    return response.data
  } catch (error) {
    console.error('Add menu item failed:', error)
    throw error
  }
}

export const deleteMenuItem = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/menuItems/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete menu item failed:', error)
    throw error
  }
}

export const getAllMenuItems = async () => {
  try {
    const response = await api.get('/api/public/menuItems/getAll')
    return response.data
  } catch (error) {
    console.error('Get all menu items failed:', error)
    return []
  }
}

export const getMenuItemById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/menuItems/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get menu item failed:', error)
    throw error
  }
}

export const updateMenuItem = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/menuItems/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update menu item failed:', error)
    throw error
  }
}

// Menu Item Image Upload
export const uploadMenuItemImage = async (menuItemId: number, file: File) => {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await multipartApi.post(
      `/api/public/menuItems/menuItem/imageUpload?menuItemId=${menuItemId}`,
      formData
    )
    return response.data
  } catch (error) {
    console.error('Upload menu item image failed:', error)
    throw error
  }
}


//Menu Category Management

export const addMenuCategory = async (data: any) => {
  try {
    const response = await api.post('/api/public/menuCategory/add', data)
    return response.data
  } catch (error) {
    console.error('Add Menu Category failed:', error)
    throw error
  }
}

export const deleteMenuCategory = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/menuCategory/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Menu Category failed:', error)
    throw error
  }
}

export const getAllMenuCategories = async () => {
  try {
    const response = await api.get('/api/public/menuCategory/getAll')
    return response.data
  } catch (error) {
    console.error('Get Menu Category failed:', error)
    return []
  }
}

export const getMenuCategoryById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/menuCategory/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Menu Category failed:', error)
    throw error
  }
}

export const updateMenuCategory = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/menuCategory/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Menu Category failed:', error)
    throw error
  }
}

// Purchase Management

export const addPurchase = async (data: any) => {
  try {
    const response = await api.post('/api/public/purchase/add', data)
    return response.data
  } catch (error) {
    console.error('Add purchase failed:', error)
    throw error
  }
}

export const deletePurchase = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/purchase/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete purchase failed:', error)
    throw error
  }
}

export const getAllPurchases = async () => {
  try {
    const response = await api.get('/api/public/purchase/getAll')
    return response.data
  } catch (error) {
    console.error('Get purchases failed:', error)
    return []
  }
}

export const getPurchaseById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/purchase/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get purchase failed:', error)
    throw error
  }
}

export const updatePurchase = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/purchase/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update purchase failed:', error)
    throw error
  }
}


//Purchase Item Management


export const addPurchaseItem = async (data: any) => {
  try {
    const response = await api.post('/api/public/purchaseItem/add', data)
    return response.data
  } catch (error) {
    console.error('Add purchase item failed:', error)
    throw error
  }
}

export const deletePurchaseItem = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/purchaseItem/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete purchase item failed:', error)
    throw error
  }
}

export const getAllPurchaseItems = async () => {
  try {
    const response = await api.get('/api/public/purchaseItem/getAll')
    return response.data
  } catch (error) {
    console.error('Get purchase items failed:', error)
    return []
  }
}

export const getPurchaseItemById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/purchaseItem/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get purchase item failed:', error)
    throw error
  }
}

export const updatePurchaseItem = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/purchaseItem/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update purchase item failed:', error)
    throw error
  }
}

//Purchase category

export const addPurchaseCategory = async (data: any) => {
  try {
    const response = await api.post('/api/public/purchaseCategory/add', data)
    return response.data
  } catch (error) {
    console.error('Add Purchase Category failed:', error)
    throw error
  }
}

export const deletePurchaseCategory = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/purchaseCategory/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Purchase Category failed:', error)
    throw error
  }
}

export const getAllPurchaseCategories = async () => {
  try {
    const response = await api.get('/api/public/purchaseCategory/getAll')
    return response.data
  } catch (error) {
    console.error('Get Purchase Category failed:', error)
    return []
  }
}

export const getPurchaseCategoryById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/purchaseCategory/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Purchase Category failed:', error)
    throw error
  }
}

export const updatePurchaseCategory = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/purchaseCategory/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Purchase Category failed:', error)
    throw error
  }
}



//Table Management

export const addTable = async (data: any) => {
  try {
    const response = await api.post('/api/public/tables/add', data)
    return response.data
  } catch (error) {
    console.error('Add table failed:', error)
    throw error
  }
}

export const deleteTable = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/tables/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete table failed:', error)
    throw error
  }
}

export const getAllTables = async () => {
  try {
    const response = await api.get('/api/public/tables/getAll')
    return response.data
  } catch (error) {
    console.error('Get all tables failed:', error)
    return []
  }
}

export const getTableById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/tables/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get table failed:', error)
    throw error
  }
}

export const updateTable = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/tables/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update table failed:', error)
    throw error
  }
}


// Table Orders

export const addTableOrder = async (data: any) => {
  try {
    const response = await api.post('/api/public/tableOrders/add', data)
    return response.data
  } catch (error) {
    console.error('Add table order failed:', error)
    throw error
  }
}

export const deleteTableOrder = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/tableOrders/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete table order failed:', error)
    throw error
  }
}

export const getAllTableOrders = async () => {
  try {
    const response = await api.get('/api/public/tableOrders/getAll')
    return response.data
  } catch (error) {
    console.error('Get all table orders failed:', error)
    return []
  }
}

export const getTableOrderById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/tableOrders/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get table order failed:', error)
    throw error
  }
}

export const updateTableOrder = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/tableOrders/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update table order failed:', error)
    throw error
  }
}



//Floor Types

export const addFloor = async (data: any) => {
  try {
    const response = await api.post('/api/public/floors/add', data)
    return response.data
  } catch (error) {
    console.error('Add Floor failed:', error)
    throw error
  }
}

export const deleteFloor = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/floors/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Floor failed:', error)
    throw error
  }
}

export const getAllFloors = async () => {
  try {
    const response = await api.get('/api/public/floors/getAll')
    return response.data
  } catch (error) {
    console.error('Get Floors failed:', error)
    return []
  }
}

export const getFloorById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/floors/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Floor failed:', error)
    throw error
  }
}

export const updateFloor = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/floors/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Floor failed:', error)
    throw error
  }
}

// Expense Type

export const addExpenseType = async (data: any) => {
  try {
    const response = await api.post('/api/public/expenseType/add', data)
    return response.data
  } catch (error) {
    console.error('Add Expense Type failed:', error)
    throw error
  }
}

export const deleteExpenseType = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/expenseType/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Expense Type failed:', error)
    throw error
  }
}

export const getAllExpenseTypes = async () => {
  try {
    const response = await api.get('/api/public/expenseType/getAll')
    return response.data
  } catch (error) {
    console.error('Get Expense Types failed:', error)
    return []
  }
}

export const getExpenseTypeById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/expenseType/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Expense Type failed:', error)
    throw error
  }
}

export const updateExpenseType = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/expenseType/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Expense Type failed:', error)
    throw error
  }
}


// Expense

export const addExpense = async (data: any) => {
  try {
    const response = await api.post('/api/public/expense/add', data)
    return response.data
  } catch (error) {
    console.error('Add Expense failed:', error)
    throw error
  }
}

export const deleteExpense = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/expense/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Expense failed:', error)
    throw error
  }
}

export const getAllExpenses = async () => {
  try {
    const response = await api.get('/api/public/expense/getAll')
    return response.data
  } catch (error) {
    console.error('Get Expenses failed:', error)
    return []
  }
}

export const getExpenseById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/expense/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Expense failed:', error)
    throw error
  }
}

export const updateExpense = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/expense/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Expense failed:', error)
    throw error
  }
}


// Expense Category

export const addExpenseCategory = async (data: any) => {
  try {
    const response = await api.post('/api/public/expenseCategory/add', data)
    return response.data
  } catch (error) {
    console.error('Add Expense Category failed:', error)
    throw error
  }
}

export const deleteExpenseCategory = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/expenseCategory/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete Expense Category failed:', error)
    throw error
  }
}

export const getAllExpenseCategories = async () => {
  try {
    const response = await api.get('/api/public/expenseCategory/getAll')
    return response.data
  } catch (error) {
    console.error('Get Expense Categories failed:', error)
    return []
  }
}

export const getExpenseCategoryById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/expenseCategory/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get Expense Category failed:', error)
    throw error
  }
}

export const updateExpenseCategory = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/expenseCategory/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update Expense Category failed:', error)
    throw error
  }
}


//Order 


export const addOrder = async (data: any) => {
  try {
    const response = await api.post('/api/public/orders/add', data)
    return response.data
  } catch (error) {
    console.error('Add order failed:', error)
    throw error
  }
}

export const deleteOrder = async (id: number) => {
  try {
    const response = await api.delete(`/api/public/orders/delete/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete order failed:', error)
    throw error
  }
}

interface GetAllOrdersParams {
  employeeId?: number
  orderType?: string
  orderStatus?: string
  tableId?: number
  tableOrderId?: number
  startDate?: string // format: 'YYYY-MM-DD'
  endDate?: string   // format: 'YYYY-MM-DD'
}

export const getAllOrders = async (params?: GetAllOrdersParams) => {
  try {
    const response = await api.get('/api/public/orders/getAll', { params })
    return response.data
  } catch (error) {
    console.error('Get orders failed:', error)
    return []
  }
}


export const getOrderById = async (id: number) => {
  try {
    const response = await api.get(`/api/public/orders/getOne/${id}`)
    return response.data
  } catch (error) {
    console.error('Get order failed:', error)
    throw error
  }
}

export const updateOrder = async (id: number, data: any) => {
  try {
    const response = await api.put(`/api/public/orders/update/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Update order failed:', error)
    throw error
  }
}

export const updateOrderStatus = async (id: number, statusData: any) => {
  try {
    const response = await api.patch(`/api/public/orders/updateOrderStatus/${id}`, statusData)
    return response.data
  } catch (error) {
    console.error('Update order status failed:', error)
    throw error
  }
}
