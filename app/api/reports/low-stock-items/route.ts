import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    // Find items that haven't been purchased in the last 30 days
    const lowStockItems = await query(
      `SELECT TOP 20
        pim.ItemName as itemName,
        pim.Category as category,
        MAX(p.PurchaseDate) as lastPurchaseDate,
        DATEDIFF(DAY, MAX(p.PurchaseDate), GETDATE()) as daysSincePurchase
       FROM PurchaseItemsMaster pim
       LEFT JOIN PurchaseItems pi ON pim.ItemName = pi.ItemName
       LEFT JOIN Purchases p ON pi.PurchaseId = p.Id
       WHERE pim.IsActive = 1
       GROUP BY pim.ItemName, pim.Category
       HAVING MAX(p.PurchaseDate) IS NULL 
          OR DATEDIFF(DAY, MAX(p.PurchaseDate), GETDATE()) > 30
       ORDER BY daysSincePurchase DESC`
    )

    return NextResponse.json(lowStockItems)
  } catch (error) {
    console.error('Error fetching low stock items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch low stock items' },
      { status: 500 }
    )
  }
}

