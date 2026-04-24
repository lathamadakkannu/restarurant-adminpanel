import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const purchaseData = await query(
      `SELECT 
        CAST(PurchaseDate AS DATE) as date,
        ISNULL(SUM(TotalAmount), 0) as totalAmount,
        COUNT(*) as count,
        ISNULL(SUM(CASE WHEN PaymentStatus = 'paid' THEN TotalAmount ELSE 0 END), 0) as paidAmount,
        ISNULL(SUM(CASE WHEN PaymentStatus IN ('pending', 'partial') THEN TotalAmount ELSE 0 END), 0) as pendingAmount
       FROM Purchases
       WHERE CAST(PurchaseDate AS DATE) BETWEEN @startDate AND @endDate
       GROUP BY CAST(PurchaseDate AS DATE)
       ORDER BY date`,
      { startDate, endDate }
    )

    return NextResponse.json(purchaseData)
  } catch (error) {
    console.error('Error fetching purchase reports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase reports' },
      { status: 500 }
    )
  }
}

