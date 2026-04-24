import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const dailyPayments = await query(
      `SELECT 
        CAST(CreatedAt AS DATE) as date,
        ISNULL(SUM(CashAmount), 0) as cash,
        ISNULL(SUM(CardAmount), 0) as card,
        ISNULL(SUM(UPIAmount), 0) as upi,
        ISNULL(SUM(Amount), 0) as total
       FROM Payments
       WHERE CAST(CreatedAt AS DATE) BETWEEN @startDate AND @endDate
         AND Status = 'completed'
       GROUP BY CAST(CreatedAt AS DATE)
       ORDER BY date`,
      { startDate, endDate }
    )

    return NextResponse.json(dailyPayments)
  } catch (error) {
    console.error('Error fetching daily payments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch daily payments' },
      { status: 500 }
    )
  }
}

