import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    const topItems = await query(
      `SELECT 
        mi.Name as itemName,
        ISNULL(SUM(ki.Quantity), 0) as quantity,
        ISNULL(SUM(ki.TotalPrice), 0) as totalSales,
        COUNT(DISTINCT k.Id) as orderCount
       FROM KOTItems ki
       INNER JOIN KOTs k ON ki.KOTId = k.Id
       INNER JOIN MenuItems mi ON ki.MenuItemId = mi.Id
       WHERE CAST(k.CreatedAt AS DATE) BETWEEN @startDate AND @endDate
         AND k.Status = 'served'
       GROUP BY mi.Name
       ORDER BY totalSales DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(topItems)
  } catch (error) {
    console.error('Error fetching top menu items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch top menu items' },
      { status: 500 }
    )
  }
}

