import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const menuItems = await query(
      'SELECT * FROM MenuItems WHERE IsActive = 1 ORDER BY Code'
    )
    return NextResponse.json(menuItems)
  } catch (error) {
    console.error('Error fetching menu items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    const id = `M${Date.now().toString().slice(-6)}`

    await query(
      `INSERT INTO MenuItems (Id, Name, Code, Price, Category, ItemType, Description, KitchenSection, IsAvailable, ImageUrl, IsActive)
       VALUES (@id, @name, @code, @price, @category, @itemType, @description, @kitchenSection, @isAvailable, @imageUrl, 1)`,
      {
        id,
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

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating menu item:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create menu item' },
      { status: 500 }
    )
  }
}

