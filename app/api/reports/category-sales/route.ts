import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    // Get sales by menu item category from KOT items
    const categorySales = await query(
      `SELECT 
        mi.Category as category,
        ISNULL(SUM(ki.TotalPrice), 0) as sales,
        COUNT(DISTINCT k.Id) as count
       FROM KOTItems ki
       INNER JOIN KOTs k ON ki.KOTId = k.Id
       INNER JOIN MenuItems mi ON ki.MenuItemId = mi.Id
       WHERE CAST(k.CreatedAt AS DATE) BETWEEN @startDate AND @endDate
         AND k.Status = 'served'
       GROUP BY mi.Category
       ORDER BY sales DESC`,
      { startDate, endDate }
    )

    return NextResponse.json(categorySales)
  } catch (error) {
    console.error('Error fetching category sales:', error)
    return NextResponse.json(
      { error: 'Failed to fetch category sales' },
      { status: 500 }
    )
  }
}

