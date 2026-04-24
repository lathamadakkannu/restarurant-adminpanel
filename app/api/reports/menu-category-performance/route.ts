import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const categoryPerformance = await query(
      `SELECT 
        mi.Category as category,
        ISNULL(SUM(ki.Quantity), 0) as itemsSold,
        ISNULL(SUM(ki.TotalPrice), 0) as totalSales
       FROM KOTItems ki
       INNER JOIN KOTs k ON ki.KOTId = k.Id
       INNER JOIN MenuItems mi ON ki.MenuItemId = mi.Id
       WHERE CAST(k.CreatedAt AS DATE) BETWEEN @startDate AND @endDate
         AND k.Status = 'served'
       GROUP BY mi.Category
       ORDER BY totalSales DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(categoryPerformance)
  } catch (error) {
    console.error('Error fetching menu category performance:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu category performance' },
      { status: 500 }
    )
  }
}

