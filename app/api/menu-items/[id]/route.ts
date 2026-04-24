import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const items = await query('SELECT * FROM MenuItems WHERE Id = @id', {
      id: params.id,
    })
    
    if (items.length === 0) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }
    
    return NextResponse.json(items[0])
  } catch (error) {
    console.error('Error fetching menu item:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu item' },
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
      name,
      code,
      price,
      category,
      itemType,
      description,
      kitchenSection,
      isAvailable,
      imageUrl,
    } = body

    await query(
      `UPDATE MenuItems 
       SET Name = @name, Code = @code, Price = @price, Category = @category,
           ItemType = @itemType, Description = @description, KitchenSection = @kitchenSection,
           IsAvailable = @isAvailable, ImageUrl = @imageUrl, UpdatedAt = GETDATE()
       WHERE Id = @id`,
      {
        id: params.id,
        name,
        code,
        price: parseFloat(price),
        category,
        itemType,
        description: description || '',
        kitchenSection,
        isAvailable: isAvailable !== false,
        imageUrl: imageUrl || '',
      }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating menu item:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update menu item' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await query('UPDATE MenuItems SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id', {
      id: params.id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting menu item:', error)
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    )
  }
}

