import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const paymentModes = await query(
      `SELECT 
        PaymentMode as paymentMode,
        ISNULL(SUM(Amount), 0) as amount,
        COUNT(*) as count
       FROM Payments
       WHERE CAST(CreatedAt AS DATE) BETWEEN @startDate AND @endDate
         AND Status = 'completed'
       GROUP BY PaymentMode
       ORDER BY amount DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(paymentModes)
  } catch (error) {
    console.error('Error fetching payment modes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment modes' },
      { status: 500 }
    )
  }
}

