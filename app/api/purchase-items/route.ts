import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const items = await query(
      'SELECT * FROM PurchaseItemsMaster WHERE IsActive = 1 ORDER BY Category, ItemName'
    )
    return NextResponse.json(items)
  } catch (error) {
    console.error('Error fetching purchase items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      itemName,
      itemCode,
      category,
      unit,
      defaultUnitPrice,
      supplier,
      description,
      isActive,
    } = body

    const id = `PIM${Date.now().toString().slice(-6)}`
    
    // Generate code if not provided
    let finalItemCode = itemCode
    if (!finalItemCode || finalItemCode.trim() === '') {
      const categoryPrefix = category.substring(0, 3).toUpperCase()
      const timestamp = Date.now().toString().slice(-4)
      finalItemCode = `${categoryPrefix}${timestamp}`
    }

    // Check if code already exists
    const existing = await query(
      'SELECT Id FROM PurchaseItemsMaster WHERE ItemCode = @itemCode',
      { itemCode: finalItemCode }
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Item code already exists' },
        { status: 400 }
      )
    }

    await query(
      `INSERT INTO PurchaseItemsMaster (
        Id, ItemName, ItemCode, Category, Unit, DefaultUnitPrice,
        Supplier, Description, IsActive
      )
      VALUES (
        @id, @itemName, @itemCode, @category, @unit, @defaultUnitPrice,
        @supplier, @description, @isActive
      )`,
      {
        id,
        itemName,
        itemCode: finalItemCode,
        category,
        unit: unit || 'kg',
        defaultUnitPrice: defaultUnitPrice ? parseFloat(defaultUnitPrice) : null,
        supplier: supplier || '',
        description: description || '',
        isActive: isActive !== false,
      }
    )

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating purchase item:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create purchase item' },
      { status: 500 }
    )
  }
}

