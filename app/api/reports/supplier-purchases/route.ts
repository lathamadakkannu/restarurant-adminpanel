import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const supplierData = await query(
      `SELECT 
        ISNULL(SupplierName, 'Unknown') as supplier,
        ISNULL(SUM(TotalAmount), 0) as totalAmount,
        COUNT(*) as count
       FROM Purchases
       WHERE CAST(PurchaseDate AS DATE) BETWEEN @startDate AND @endDate
       GROUP BY SupplierName
       ORDER BY totalAmount DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(supplierData)
  } catch (error) {
    console.error('Error fetching supplier purchases:', error)
    return NextResponse.json(
      { error: 'Failed to fetch supplier purchases' },
      { status: 500 }
    )
  }
}

