import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0]

    // Total Sales (today)
    const salesResult = await query(
      `SELECT 
        ISNULL(SUM(TotalAmount), 0) as totalSales
       FROM DiningSessions 
       WHERE CAST(StartTime AS DATE) = @today AND Status = 'closed'
       UNION ALL
       SELECT 
        ISNULL(SUM(TotalAmount), 0) as totalSales
       FROM ParcelOrders 
       WHERE CAST(OrderDate AS DATE) = @today AND Status IN ('completed', 'delivered')`,
      { today }
    )

    // Total Orders
    const ordersResult = await query(
      `SELECT COUNT(*) as totalOrders
       FROM (
         SELECT Id FROM DiningSessions WHERE CAST(StartTime AS DATE) = @today
         UNION ALL
         SELECT Id FROM ParcelOrders WHERE CAST(OrderDate AS DATE) = @today
       ) as orders`,
      { today }
    )

    // Active Employees
    const employeesResult = await query(
      'SELECT COUNT(*) as activeEmployees FROM Users WHERE IsActive = 1 AND Role IN (\'waiter\', \'cashier\', \'manager\')'
    )

    // Menu Items
    const menuItemsResult = await query(
      'SELECT COUNT(*) as menuItems FROM MenuItems WHERE IsActive = 1'
    )

    const totalSales = salesResult.reduce((sum: number, row: any) => sum + (row.totalSales || 0), 0)

    return NextResponse.json({
      totalSales: totalSales || 0,
      totalOrders: ordersResult[0]?.totalOrders || 0,
      activeEmployees: employeesResult[0]?.activeEmployees || 0,
      menuItems: menuItemsResult[0]?.menuItems || 0,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      {
        totalSales: 0,
        totalOrders: 0,
        activeEmployees: 0,
        menuItems: 0,
      },
      { status: 500 }
    )
  }
}

