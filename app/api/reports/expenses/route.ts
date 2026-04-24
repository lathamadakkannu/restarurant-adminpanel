import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const expenseData = await query(
      `SELECT 
        CAST(ExpenseDate AS DATE) as date,
        ISNULL(SUM(Amount), 0) as totalAmount,
        COUNT(*) as count,
        ISNULL(SUM(CASE WHEN Status = 'approved' THEN Amount ELSE 0 END), 0) as approvedAmount,
        ISNULL(SUM(CASE WHEN Status = 'pending' THEN Amount ELSE 0 END), 0) as pendingAmount
       FROM Expenses
       WHERE CAST(ExpenseDate AS DATE) BETWEEN @startDate AND @endDate
       GROUP BY CAST(ExpenseDate AS DATE)
       ORDER BY date`,
      { startDate, endDate }
    )

    return NextResponse.json(expenseData)
  } catch (error) {
    console.error('Error fetching expense reports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense reports' },
      { status: 500 }
    )
  }
}

