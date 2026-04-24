import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const items = await query(
      'SELECT * FROM PurchaseItemsMaster WHERE Id = @id',
      { id: params.id }
    )

    if (items.length === 0) {
      return NextResponse.json({ error: 'Purchase item not found' }, { status: 404 })
    }

    return NextResponse.json(items[0])
  } catch (error) {
    console.error('Error fetching purchase item:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase item' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if code already exists (excluding current item)
    if (itemCode) {
      const existing = await query(
        'SELECT Id FROM PurchaseItemsMaster WHERE ItemCode = @itemCode AND Id != @id',
        { itemCode, id: params.id }
      )

      if (existing.length > 0) {
        return NextResponse.json(
          { error: 'Item code already exists' },
          { status: 400 }
        )
      }
    }

    await query(
      `UPDATE PurchaseItemsMaster 
       SET ItemName = @itemName,
           ItemCode = @itemCode,
           Category = @category,
           Unit = @unit,
           DefaultUnitPrice = @defaultUnitPrice,
           Supplier = @supplier,
           Description = @description,
           IsActive = @isActive,
           UpdatedAt = GETDATE()
       WHERE Id = @id`,
      {
        id: params.id,
        itemName,
        itemCode: itemCode || '',
        category,
        unit: unit || 'kg',
        defaultUnitPrice: defaultUnitPrice ? parseFloat(defaultUnitPrice) : null,
        supplier: supplier || '',
        description: description || '',
        isActive: isActive !== false,
      }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating purchase item:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update purchase item' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Soft delete - set IsActive to 0
    await query(
      'UPDATE PurchaseItemsMaster SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id',
      { id: params.id }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deactivating purchase item:', error)
    return NextResponse.json(
      { error: 'Failed to deactivate purchase item' },
      { status: 500 }
    )
  }
}

