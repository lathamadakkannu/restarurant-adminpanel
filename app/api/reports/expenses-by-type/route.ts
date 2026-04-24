import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const expenseByType = await query(
      `SELECT 
        et.TypeName as typeName,
        ISNULL(SUM(e.Amount), 0) as totalAmount,
        COUNT(*) as count
       FROM Expenses e
       INNER JOIN ExpenseTypes et ON e.ExpenseTypeId = et.Id
       WHERE CAST(e.ExpenseDate AS DATE) BETWEEN @startDate AND @endDate
       GROUP BY et.TypeName
       ORDER BY totalAmount DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(expenseByType)
  } catch (error) {
    console.error('Error fetching expenses by type:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expenses by type' },
      { status: 500 }
    )
  }
}

