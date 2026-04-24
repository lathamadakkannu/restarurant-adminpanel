import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate') || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get('endDate') || new Date().toISOString().split('T')[0]

    // Get dine-in sales by date
    const dineInSales = await query(
      `SELECT 
        CAST(StartTime AS DATE) as date,
        ISNULL(SUM(TotalAmount), 0) as sales
       FROM DiningSessions
       WHERE CAST(StartTime AS DATE) BETWEEN @startDate AND @endDate
         AND Status = 'closed'
       GROUP BY CAST(StartTime AS DATE)
       ORDER BY date`,
      { startDate, endDate }
    )

    // Get parcel sales by date
    const parcelSales = await query(
      `SELECT 
        CAST(OrderDate AS DATE) as date,
        ISNULL(SUM(TotalAmount), 0) as sales
       FROM ParcelOrders
       WHERE CAST(OrderDate AS DATE) BETWEEN @startDate AND @endDate
         AND Status IN ('completed', 'delivered')
       GROUP BY CAST(OrderDate AS DATE)
       ORDER BY date`,
      { startDate, endDate }
    )

    // Combine and merge data
    const salesMap = new Map<string, { dineInSales: number; parcelSales: number }>()

    dineInSales.forEach((row: any) => {
      const date = row.date.toISOString().split('T')[0]
      salesMap.set(date, { dineInSales: row.sales || 0, parcelSales: 0 })
    })

    parcelSales.forEach((row: any) => {
      const date = row.date.toISOString().split('T')[0]
      const existing = salesMap.get(date) || { dineInSales: 0, parcelSales: 0 }
      salesMap.set(date, { ...existing, parcelSales: row.sales || 0 })
    })

    // Convert to array and fill missing dates
    const result: Array<{ date: string; dineInSales: number; parcelSales: number; totalSales: number }> = []
    const start = new Date(startDate)
    const end = new Date(endDate)

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      const data = salesMap.get(dateStr) || { dineInSales: 0, parcelSales: 0 }
      result.push({
        date: dateStr,
        dineInSales: data.dineInSales,
        parcelSales: data.parcelSales,
        totalSales: data.dineInSales + data.parcelSales,
      })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching sales reports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sales reports' },
      { status: 500 }
    )
  }
}

