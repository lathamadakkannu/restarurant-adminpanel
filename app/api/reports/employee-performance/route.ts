import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const employeePerformance = await query(
      `SELECT 
        u.Id as employeeId,
        u.Name as employeeName,
        u.Role as role,
        COUNT(DISTINCT ds.Id) as totalSessions,
        ISNULL(SUM(ds.TotalAmount), 0) as totalSales,
        COUNT(DISTINCT ds.Id) as totalOrders,
        CASE 
          WHEN COUNT(DISTINCT ds.Id) > 0 
          THEN ISNULL(SUM(ds.TotalAmount), 0) / COUNT(DISTINCT ds.Id)
          ELSE 0
        END as averageOrderValue
       FROM Users u
       LEFT JOIN DiningSessions ds ON u.Id = ds.WaiterId
         AND CAST(ds.StartTime AS DATE) BETWEEN @startDate AND @endDate
         AND ds.Status = 'closed'
       WHERE u.Role IN ('waiter', 'cashier', 'manager')
         AND u.IsActive = 1
       GROUP BY u.Id, u.Name, u.Role
       HAVING COUNT(DISTINCT ds.Id) > 0
       ORDER BY totalSales DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(employeePerformance)
  } catch (error) {
    console.error('Error fetching employee performance:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employee performance' },
      { status: 500 }
    )
  }
}

