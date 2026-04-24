import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const inventoryData = await query(
      `SELECT 
        pi.Category as category,
        ISNULL(SUM(pi.Quantity), 0) as totalPurchased,
        ISNULL(SUM(pi.TotalPrice), 0) as totalAmount,
        COUNT(DISTINCT pi.Id) as itemCount,
        CASE 
          WHEN SUM(pi.Quantity) > 0 
          THEN ISNULL(SUM(pi.TotalPrice), 0) / SUM(pi.Quantity)
          ELSE 0
        END as averagePrice
       FROM PurchaseItems pi
       INNER JOIN Purchases p ON pi.PurchaseId = p.Id
       WHERE CAST(p.PurchaseDate AS DATE) BETWEEN @startDate AND @endDate
       GROUP BY pi.Category
       ORDER BY totalAmount DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(inventoryData)
  } catch (error) {
    console.error('Error fetching inventory data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch inventory data' },
      { status: 500 }
    )
  }
}

